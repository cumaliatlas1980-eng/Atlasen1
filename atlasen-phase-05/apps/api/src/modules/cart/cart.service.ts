import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AtlasenDatabase, type AtlasenTransactionClient } from '@atlasen/database';
import { evaluateCartCapacity, isValidCartQuantity } from './cart-policy';

type StockTotal = { available: number };
type ProductVariantForCart = {
  id: string;
  sku: string;
  optionData: unknown;
  status: string;
  product: { id: string; slug: string; name: string; shortDescription: string | null; status: string; publishedAt: Date | null };
  prices: Array<{ amountMinor: bigint; compareAtMinor: bigint | null; currency: string }>;
};
type CartItemForResponse = {
  id: string;
  variantId: string;
  quantity: number;
  variant: ProductVariantForCart;
};

const CART_TTL_DAYS = 30;
const MAX_TRANSACTION_ATTEMPTS = 3;
const CART_MARKET = 'TR';
const CART_CURRENCY = 'TRY';

@Injectable()
export class CartService {
  constructor(private readonly database: AtlasenDatabase) {}

  private isPrismaCode(error: unknown, code: 'P2002' | 'P2034'): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
  }

  private async transaction<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, {
          isolationLevel: 'Serializable',
          maxWait: 5_000,
          timeout: 10_000,
        });
      } catch (error) {
        if ((this.isPrismaCode(error, 'P2034') || this.isPrismaCode(error, 'P2002')) && attempt < MAX_TRANSACTION_ATTEMPTS) continue;
        throw error;
      }
    }
    throw new ServiceUnavailableException('Cart transaction could not be serialized; retry the request');
  }

  private async ensureCart(tx: AtlasenTransactionClient, anonymousId: string) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + CART_TTL_DAYS * 24 * 60 * 60 * 1_000);
    const existing = await tx.cart.findUnique({ where: { anonymousId } });

    if (!existing) {
      return tx.cart.create({ data: { anonymousId, currency: CART_CURRENCY, expiresAt } });
    }

    if (existing.expiresAt && existing.expiresAt <= now) {
      await tx.cartItem.deleteMany({ where: { cartId: existing.id } });
    }
    return tx.cart.update({ where: { id: existing.id }, data: { currency: CART_CURRENCY, expiresAt } });
  }

  private async getVariant(tx: AtlasenTransactionClient, variantId: string, now = new Date()): Promise<ProductVariantForCart> {
    const variant = await tx.productVariant.findFirst({
      where: {
        id: variantId,
        status: 'ACTIVE',
        product: { status: 'ACTIVE', publishedAt: { lte: now } },
      },
      select: {
        id: true,
        sku: true,
        optionData: true,
        status: true,
        product: { select: { id: true, slug: true, name: true, shortDescription: true, status: true, publishedAt: true } },
        prices: {
          where: {
            marketCode: CART_MARKET,
            currency: CART_CURRENCY,
            validFrom: { lte: now },
            OR: [{ validUntil: null }, { validUntil: { gt: now } }],
          },
          orderBy: { validFrom: 'desc' },
          take: 1,
          select: { amountMinor: true, compareAtMinor: true, currency: true },
        },
      },
    });
    if (!variant) throw new NotFoundException('This product variant is not available');
    return variant as ProductVariantForCart;
  }

  private async getAvailableStock(tx: AtlasenTransactionClient, variantId: string): Promise<number> {
    const rows = await tx.$queryRaw<StockTotal[]>`
      SELECT COALESCE(SUM(balance."onHand" - balance."reserved" - balance."quarantined"), 0)::int AS "available"
      FROM "InventoryBalance" AS balance
      INNER JOIN "Warehouse" AS warehouse ON warehouse."id" = balance."warehouseId"
      WHERE balance."variantId" = ${variantId}::uuid
        AND warehouse."countryCode" = ${CART_MARKET}
    `;
    const available = rows[0]?.available ?? 0;
    return Number.isSafeInteger(available) && available > 0 ? available : 0;
  }

  private async buildCartResponse(tx: AtlasenTransactionClient, cartId: string) {
    const now = new Date();
    const cart = await tx.cart.findUnique({
      where: { id: cartId },
      include: {
        items: {
          orderBy: { createdAt: 'asc' },
          include: {
            variant: {
              include: {
                product: { select: { id: true, slug: true, name: true, shortDescription: true, status: true, publishedAt: true } },
                prices: {
                  where: {
                    marketCode: CART_MARKET,
                    currency: CART_CURRENCY,
                    validFrom: { lte: now },
                    OR: [{ validUntil: null }, { validUntil: { gt: now } }],
                  },
                  orderBy: { validFrom: 'desc' },
                  take: 1,
                },
              },
            },
          },
        },
      },
    });
    if (!cart) throw new NotFoundException('Cart not found');

    const items = cart.items as CartItemForResponse[];
    let subtotalMinor = 0n;
    let hasUnpricedLine = false;
    let canCheckout = items.length > 0;
    const lines: Array<Record<string, unknown>> = [];
    for (const item of items) {
      const variant = item.variant;
      const activeProduct = variant.status === 'ACTIVE'
        && variant.product.status === 'ACTIVE'
        && variant.product.publishedAt !== null
        && variant.product.publishedAt <= now;
      const price = activeProduct ? variant.prices[0] : undefined;
      const availableStock = activeProduct ? await this.getAvailableStock(tx, variant.id) : 0;
      const purchasable = Boolean(price) && availableStock >= item.quantity;
      const unitAmountMinor = price?.amountMinor ?? null;
      const lineAmountMinor = unitAmountMinor === null ? null : unitAmountMinor * BigInt(item.quantity);
      if (lineAmountMinor === null) hasUnpricedLine = true;
      else subtotalMinor += lineAmountMinor;
      if (!purchasable) canCheckout = false;

      lines.push({
        itemId: item.id,
        variantId: variant.id,
        sku: variant.sku,
        options: variant.optionData,
        product: {
          id: variant.product.id,
          slug: variant.product.slug,
          name: variant.product.name,
          shortDescription: variant.product.shortDescription,
        },
        quantity: item.quantity,
        unitAmountMinor: unitAmountMinor?.toString() ?? null,
        compareAtMinor: price?.compareAtMinor?.toString() ?? null,
        lineAmountMinor: lineAmountMinor?.toString() ?? null,
        currency: CART_CURRENCY,
        availableStock,
        purchasable,
      });
    }

    return {
      id: cart.id,
      currency: CART_CURRENCY,
      expiresAt: cart.expiresAt?.toISOString() ?? null,
      lines,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotalMinor: hasUnpricedLine ? null : subtotalMinor.toString(),
      canCheckout,
      note: 'Cart quantities do not reserve stock. Price and stock are checked again when checkout begins.',
    };
  }

  async get(anonymousId: string) {
    return this.transaction(async (tx) => {
      const cart = await this.ensureCart(tx, anonymousId);
      return this.buildCartResponse(tx, cart.id);
    });
  }

  async setItemQuantity(anonymousId: string, variantId: string, quantity: number) {
    if (!isValidCartQuantity(quantity)) {
      throw new BadRequestException('Cart quantity must be an integer between 1 and 10');
    }
    return this.transaction(async (tx) => {
      const cart = await this.ensureCart(tx, anonymousId);
      const variant = await this.getVariant(tx, variantId);
      if (!variant.prices[0]) throw new ConflictException('This product has no active price for the current market');
      const availableStock = await this.getAvailableStock(tx, variantId);
      if (quantity > availableStock) throw new ConflictException('Requested quantity exceeds currently available stock');

      const currentItems: Array<{ variantId: string; quantity: number }> = await tx.cartItem.findMany({
        where: { cartId: cart.id },
        select: { variantId: true, quantity: true },
      });
      const capacity = evaluateCartCapacity(currentItems, variantId, quantity);
      if (!capacity.allowed && capacity.reason === 'LINE_LIMIT') throw new ConflictException('Cart line limit reached');
      if (!capacity.allowed && capacity.reason === 'ITEM_LIMIT') throw new ConflictException('Cart item limit reached');

      await tx.cartItem.upsert({
        where: { cartId_variantId: { cartId: cart.id, variantId } },
        create: { cartId: cart.id, variantId, quantity },
        update: { quantity },
      });
      return this.buildCartResponse(tx, cart.id);
    });
  }

  async removeItem(anonymousId: string, variantId: string) {
    return this.transaction(async (tx) => {
      const cart = await this.ensureCart(tx, anonymousId);
      await tx.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
      return this.buildCartResponse(tx, cart.id);
    });
  }

  async clear(anonymousId: string) {
    return this.transaction(async (tx) => {
      const cart = await this.ensureCart(tx, anonymousId);
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return this.buildCartResponse(tx, cart.id);
    });
  }
}
