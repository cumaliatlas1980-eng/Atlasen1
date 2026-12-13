import { ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { AtlasenDatabase, type AtlasenTransactionClient } from '@atlasen/database';
import { canAddWishlistItem, MAX_WISHLIST_ITEMS } from './wishlist.policy';
import { sanitizeWishlistOptions } from './wishlist-options.policy';

const MAX_ATTEMPTS = 3;
const MARKET_CODE = 'TR';
const CURRENCY = 'TRY';

@Injectable()
export class WishlistService {
  constructor(private readonly database: AtlasenDatabase) {}

  private isPrismaCode(error: unknown, code: 'P2002' | 'P2034'): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === code;
  }

  private async serializable<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, { isolationLevel: 'Serializable', maxWait: 5_000, timeout: 10_000 });
      } catch (error) {
        if ((this.isPrismaCode(error, 'P2034') || this.isPrismaCode(error, 'P2002')) && attempt < MAX_ATTEMPTS) continue;
        throw error;
      }
    }
    throw new ServiceUnavailableException('Wishlist transaction could not be serialized; retry the request');
  }

  private async ensureDefaultWishlist(tx: AtlasenTransactionClient, customerId: string): Promise<{ id: string }> {
    const existing = await tx.wishlist.findFirst({
      where: { customerId, isDefault: true },
      select: { id: true },
    });
    if (existing) return existing;
    return tx.wishlist.create({
      data: { customerId, name: 'Wishlist', isDefault: true },
      select: { id: true },
    });
  }

  async list(customerId: string) {
    const wishlist = await this.database.wishlist.findFirst({
      where: { customerId, isDefault: true },
      select: { id: true },
    });
    if (!wishlist) return { items: [] };

    const now = new Date();
    const items = await this.database.wishlistItem.findMany({
      where: {
        wishlistId: wishlist.id,
        variant: {
          status: 'ACTIVE',
          product: { status: 'ACTIVE', publishedAt: { lte: now } },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        variantId: true,
        createdAt: true,
        variant: {
          select: {
            sku: true,
            optionData: true,
            prices: {
              where: {
                marketCode: MARKET_CODE,
                currency: CURRENCY,
                validFrom: { lte: now },
                OR: [{ validUntil: null }, { validUntil: { gt: now } }],
              },
              orderBy: { validFrom: 'desc' },
              take: 1,
              select: { amountMinor: true, currency: true },
            },
            product: { select: { slug: true, name: true, shortDescription: true } },
          },
        },
      },
    });

    return {
      items: items.map((item) => ({
        id: item.id,
        variantId: item.variantId,
        createdAt: item.createdAt,
        sku: item.variant.sku,
        options: sanitizeWishlistOptions(item.variant.optionData),
        product: item.variant.product,
        price: item.variant.prices[0]
          ? { amountMinor: item.variant.prices[0].amountMinor.toString(), currency: item.variant.prices[0].currency }
          : null,
      })),
    };
  }

  async add(customerId: string, variantId: string) {
    return this.serializable(async (tx) => {
      const now = new Date();
      const variant = await tx.productVariant.findFirst({
        where: {
          id: variantId,
          status: 'ACTIVE',
          product: { status: 'ACTIVE', publishedAt: { lte: now } },
        },
        select: { id: true },
      });
      if (!variant) throw new NotFoundException('This product variant is not available');

      const wishlist = await this.ensureDefaultWishlist(tx, customerId);
      const where = { wishlistId_variantId: { wishlistId: wishlist.id, variantId } };
      const existing = await tx.wishlistItem.findUnique({ where, select: { id: true, variantId: true, createdAt: true } });
      if (existing) return { added: false, item: existing };

      const count = await tx.wishlistItem.count({ where: { wishlistId: wishlist.id } });
      if (!canAddWishlistItem(count)) throw new ConflictException(`Wishlist item limit reached (${MAX_WISHLIST_ITEMS})`);

      const item = await tx.wishlistItem.create({
        data: { wishlistId: wishlist.id, variantId },
        select: { id: true, variantId: true, createdAt: true },
      });
      return { added: true, item };
    });
  }

  async remove(customerId: string, variantId: string) {
    const wishlist = await this.database.wishlist.findFirst({
      where: { customerId, isDefault: true },
      select: { id: true },
    });
    if (!wishlist) return { removed: false };
    const result = await this.database.wishlistItem.deleteMany({
      where: { wishlistId: wishlist.id, variantId },
    });
    return { removed: result.count === 1 };
  }
}
