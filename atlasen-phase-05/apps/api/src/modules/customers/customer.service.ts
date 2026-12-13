import { BadRequestException, ConflictException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { AtlasenDatabase, type AtlasenTransactionClient } from '@atlasen/database';
import type { CreateCustomerAddressDto, UpdateCustomerAddressDto } from './customer.dto';
import { normalizeAddressText, normalizeCountryCode, validateAddressInput } from './address-policy';
import { sanitizeMembershipBenefits } from './membership-policy';
import { CUSTOMER_SHIPMENT_EVENT_LABELS, normalizeCarrierDisplayName, normalizeTrackingNumber, sanitizeCarrierTrackingUrl, toCustomerShipmentEvent } from './shipment-tracking.policy';
import { calculateDeliveredQuantity, getRemainingReturnSelectionQuantity } from '../returns/return-selection.policy';

const MAX_CUSTOMER_ADDRESSES = 10;
const RETURN_ELIGIBLE_ORDERS_PAGE_SIZE = 20;
const MAX_TRANSACTION_ATTEMPTS = 3;
type CustomerOrderListRecord = {
  id: string; orderNumber: string; status: string; currency: string; subtotalMinor: bigint; discountMinor: bigint;
  shippingMinor: bigint; taxMinor: bigint; totalMinor: bigint; createdAt: Date;
  items: Array<{ id: string; variantId: string | null; skuSnapshot: string; nameSnapshot: string; quantity: number; unitAmountMinor: bigint; lineAmountMinor: bigint; variant: { product: { id: string; slug: string; name: string } } | null; shipmentItems: Array<{ quantity: number; shipment: { status: string } }>; returnItems: Array<{ quantity: number }> }>; 
  shipments: Array<{ status: string }>;
};
type CustomerOrderDetailRecord = {
  id: string; orderNumber: string; status: string; currency: string; subtotalMinor: bigint; discountMinor: bigint;
  shippingMinor: bigint; taxMinor: bigint; totalMinor: bigint; shippingSnapshot: unknown; billingSnapshot: unknown;
  createdAt: Date; updatedAt: Date;
  items: Array<{ id: string; skuSnapshot: string; nameSnapshot: string; optionSnapshot: unknown; quantity: number; unitAmountMinor: bigint; lineAmountMinor: bigint }>;
  payments: Array<{ status: string; provider: string; amountMinor: bigint; currency: string; createdAt: Date }>;
  shipments: Array<{ id: string; carrier: string; trackingNumber: string | null; trackingUrl: string | null; status: string; createdAt: Date; items: Array<{ quantity: number; orderItem: { id: string; nameSnapshot: string; skuSnapshot: string } }>; events: Array<{ id: string; eventCode: string; occurredAt: Date | null; createdAt: Date }> }>;
};
const addressSelect = {
  id: true,
  label: true,
  firstName: true,
  lastName: true,
  phone: true,
  countryCode: true,
  city: true,
  district: true,
  postalCode: true,
  addressLine1: true,
  addressLine2: true,
  taxNumber: true,
  isDefault: true,
  createdAt: true,
  updatedAt: true,
} as const;

function normalizeAddressInput<T extends CreateCustomerAddressDto | UpdateCustomerAddressDto>(input: T) {
  return {
    ...(input.label !== undefined ? { label: normalizeAddressText(input.label) } : {}),
    ...(input.firstName !== undefined ? { firstName: normalizeAddressText(input.firstName) } : {}),
    ...(input.lastName !== undefined ? { lastName: normalizeAddressText(input.lastName) } : {}),
    ...(input.phone !== undefined ? { phone: normalizeAddressText(input.phone) } : {}),
    ...(input.countryCode !== undefined ? { countryCode: normalizeCountryCode(input.countryCode) } : {}),
    ...(input.city !== undefined ? { city: normalizeAddressText(input.city) } : {}),
    ...(input.district !== undefined ? { district: normalizeAddressText(input.district) } : {}),
    ...(input.postalCode !== undefined ? { postalCode: normalizeAddressText(input.postalCode) } : {}),
    ...(input.addressLine1 !== undefined ? { addressLine1: normalizeAddressText(input.addressLine1) } : {}),
    ...(input.addressLine2 !== undefined ? { addressLine2: normalizeAddressText(input.addressLine2) } : {}),
    ...(input.taxNumber !== undefined ? { taxNumber: normalizeAddressText(input.taxNumber) } : {}),
  };
}

@Injectable()
export class CustomerService {
  constructor(private readonly database: AtlasenDatabase) {}

  private isSerializationFailure(error: unknown): boolean {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2034';
  }

  private async serializable<T>(work: (tx: AtlasenTransactionClient) => Promise<T>): Promise<T> {
    for (let attempt = 1; attempt <= MAX_TRANSACTION_ATTEMPTS; attempt += 1) {
      try {
        return await this.database.$transaction(work, { isolationLevel: 'Serializable', maxWait: 5_000, timeout: 10_000 });
      } catch (error) {
        if (this.isSerializationFailure(error) && attempt < MAX_TRANSACTION_ATTEMPTS) continue;
        throw error;
      }
    }
    throw new ServiceUnavailableException('Customer account transaction could not be serialized; retry the request');
  }

  private assertAddressFields(input: CreateCustomerAddressDto | UpdateCustomerAddressDto, mode: 'create' | 'update'): void {
    const validationError = validateAddressInput(input, mode);
    if (validationError) throw new BadRequestException(validationError);
  }

  async getProfile(customerId: string) {
    const customer = await this.database.customer.findUnique({
      where: { id: customerId },
      select: { id: true, email: true, firstName: true, lastName: true, phone: true, createdAt: true },
    });
    if (!customer) throw new NotFoundException('Customer profile not found');
    return customer;
  }

  async listAddresses(customerId: string) {
    return this.database.customerAddress.findMany({
      where: { customerId },
      select: addressSelect,
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    });
  }

  async createAddress(customerId: string, actorUserId: string, input: CreateCustomerAddressDto) {
    this.assertAddressFields(input, 'create');
    return this.serializable(async (tx) => {
      const count = await tx.customerAddress.count({ where: { customerId } });
      if (count >= MAX_CUSTOMER_ADDRESSES) throw new ConflictException('Address limit reached');
      const shouldBeDefault = input.isDefault === true || count === 0;
      if (shouldBeDefault) await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
      const normalized = normalizeAddressInput(input);
      const address = await tx.customerAddress.create({
        data: {
          customerId,
          ...normalized,
          firstName: normalized.firstName ?? normalizeAddressText(input.firstName),
          lastName: normalized.lastName ?? normalizeAddressText(input.lastName),
          countryCode: normalized.countryCode ?? normalizeCountryCode(input.countryCode),
          city: normalized.city ?? normalizeAddressText(input.city),
          addressLine1: normalized.addressLine1 ?? normalizeAddressText(input.addressLine1),
          isDefault: shouldBeDefault,
        },
        select: addressSelect,
      });
      await tx.auditEvent.create({
        data: { actorId: actorUserId, action: 'customer.address.created', resource: 'CustomerAddress', resourceId: address.id, metadata: { countryCode: address.countryCode, isDefault: address.isDefault } },
      });
      return address;
    });
  }

  async updateAddress(customerId: string, actorUserId: string, addressId: string, input: UpdateCustomerAddressDto) {
    this.assertAddressFields(input, 'update');
    return this.serializable(async (tx) => {
      const existing = await tx.customerAddress.findFirst({ where: { id: addressId, customerId }, select: { id: true, isDefault: true } });
      if (!existing) throw new NotFoundException('Address not found');
      if (input.isDefault === true) {
        await tx.customerAddress.updateMany({ where: { customerId }, data: { isDefault: false } });
      } else if (input.isDefault === false && existing.isDefault) {
        const replacement = await tx.customerAddress.findFirst({
          where: { customerId, id: { not: addressId } },
          orderBy: { updatedAt: 'desc' },
          select: { id: true },
        });
        if (!replacement) throw new ConflictException('The only saved address cannot be unset as default');
        await tx.customerAddress.update({ where: { id: replacement.id }, data: { isDefault: true } });
      }
      const address = await tx.customerAddress.update({
        where: { id: addressId },
        data: { ...normalizeAddressInput(input), ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}) },
        select: addressSelect,
      });
      await tx.auditEvent.create({
        data: { actorId: actorUserId, action: 'customer.address.updated', resource: 'CustomerAddress', resourceId: address.id, metadata: { updatedFields: Object.keys(input).filter((key) => key !== 'isDefault'), isDefault: address.isDefault } },
      });
      return address;
    });
  }

  async deleteAddress(customerId: string, actorUserId: string, addressId: string): Promise<void> {
    await this.serializable(async (tx) => {
      const existing = await tx.customerAddress.findFirst({
        where: { id: addressId, customerId },
        select: { id: true, isDefault: true },
      });
      if (!existing) throw new NotFoundException('Address not found');
      await tx.customerAddress.delete({ where: { id: addressId } });
      await tx.auditEvent.create({
        data: { actorId: actorUserId, action: 'customer.address.deleted', resource: 'CustomerAddress', resourceId: addressId, metadata: { wasDefault: existing.isDefault } },
      });
      if (existing.isDefault) {
        const next = await tx.customerAddress.findFirst({ where: { customerId }, orderBy: { updatedAt: 'desc' }, select: { id: true } });
        if (next) await tx.customerAddress.update({ where: { id: next.id }, data: { isDefault: true } });
      }
    });
  }

  async getMembership(customerId: string) {
    const now = new Date();
    const membership = await this.database.customerMembership.findFirst({
      where: { customerId, validFrom: { lte: now }, OR: [{ validUntil: null }, { validUntil: { gt: now } }] },
      select: {
        validFrom: true, validUntil: true,
        tier: { select: { code: true, name: true, benefits: true } },
      },
    });
    if (!membership) return null;
    return {
      status: 'ACTIVE',
      validFrom: membership.validFrom.toISOString(),
      validUntil: membership.validUntil?.toISOString() ?? null,
      tier: {
        code: membership.tier.code,
        name: membership.tier.name,
        benefits: sanitizeMembershipBenefits(membership.tier.benefits),
      },
    };
  }

  async listOrders(customerId: string) {
    const orders: CustomerOrderListRecord[] = await this.database.order.findMany({
      where: { customerId },
      select: {
        id: true, orderNumber: true, status: true, currency: true,
        subtotalMinor: true, discountMinor: true, shippingMinor: true,
        taxMinor: true, totalMinor: true, createdAt: true,
        items: { select: { id: true, variantId: true, skuSnapshot: true, nameSnapshot: true, quantity: true, unitAmountMinor: true, lineAmountMinor: true, variant: { select: { product: { select: { id: true, slug: true, name: true } } } }, shipmentItems: { select: { quantity: true, shipment: { select: { status: true } } } }, returnItems: { where: { returnRequest: { is: { status: { not: 'REJECTED' } } } }, select: { quantity: true } } } },
        shipments: { select: { status: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return orders.map((order) => ({
      ...order,
      subtotalMinor: order.subtotalMinor.toString(),
      discountMinor: order.discountMinor.toString(),
      shippingMinor: order.shippingMinor.toString(),
      taxMinor: order.taxMinor.toString(),
      totalMinor: order.totalMinor.toString(),
      items: order.items.map(({ shipmentItems, returnItems, ...item }) => {
        const deliveredQuantity = calculateDeliveredQuantity(item.quantity, shipmentItems.map((entry) => ({ quantity: entry.quantity, status: entry.shipment.status })));
        const alreadyRequestedQuantity = returnItems.reduce((sum, entry) => sum + entry.quantity, 0);
        return { ...item, deliveredQuantity, alreadyRequestedQuantity, remainingReturnSelectionQuantity: getRemainingReturnSelectionQuantity(deliveredQuantity, alreadyRequestedQuantity), unitAmountMinor: item.unitAmountMinor.toString(), lineAmountMinor: item.lineAmountMinor.toString() };
      }),
    }));
  }


  async listReturnEligibleOrders(customerId: string, cursor?: string) {
    if (cursor) {
      const ownedCursor = await this.database.order.findFirst({
        where: { id: cursor, customerId, items: { some: { shipmentItems: { some: { shipment: { is: { status: 'DELIVERED' as const } } } } } } },
        select: { id: true },
      });
      if (!ownedCursor) throw new BadRequestException('Invalid order cursor');
    }

    const where = {
      customerId,
      items: { some: { shipmentItems: { some: { shipment: { is: { status: 'DELIVERED' as const } } } } } },
    };
    const page = await this.database.order.findMany({
      where,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        createdAt: true,
        items: {
          select: {
            id: true,
            nameSnapshot: true,
            quantity: true,
            shipmentItems: { select: { quantity: true, shipment: { select: { status: true } } } },
            returnItems: {
              where: { returnRequest: { is: { status: { not: 'REJECTED' } } } },
              select: { quantity: true },
            },
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: RETURN_ELIGIBLE_ORDERS_PAGE_SIZE + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = page.length > RETURN_ELIGIBLE_ORDERS_PAGE_SIZE;
    const visiblePage = page.slice(0, RETURN_ELIGIBLE_ORDERS_PAGE_SIZE);
    const items = visiblePage.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      items: order.items.map((item) => {
        const deliveredQuantity = calculateDeliveredQuantity(item.quantity, item.shipmentItems.map((entry) => ({ quantity: entry.quantity, status: entry.shipment.status })));
        const alreadyRequestedQuantity = item.returnItems.reduce((sum, entry) => sum + entry.quantity, 0);
        return {
          id: item.id,
          nameSnapshot: item.nameSnapshot,
          quantity: item.quantity,
          deliveredQuantity,
          alreadyRequestedQuantity,
          remainingReturnSelectionQuantity: getRemainingReturnSelectionQuantity(deliveredQuantity, alreadyRequestedQuantity),
        };
      }),
    }));

    return {
      items,
      nextCursor: hasMore ? visiblePage[visiblePage.length - 1]?.id ?? null : null,
    };
  }

  async getOrder(customerId: string, orderId: string) {
    const order: CustomerOrderDetailRecord | null = await this.database.order.findFirst({
      where: { id: orderId, customerId },
      select: {
        id: true, orderNumber: true, status: true, currency: true,
        subtotalMinor: true, discountMinor: true, shippingMinor: true,
        taxMinor: true, totalMinor: true, shippingSnapshot: true,
        billingSnapshot: true, createdAt: true, updatedAt: true,
        items: { select: { id: true, skuSnapshot: true, nameSnapshot: true, optionSnapshot: true, quantity: true, unitAmountMinor: true, lineAmountMinor: true } },
        payments: { select: { status: true, provider: true, amountMinor: true, currency: true, createdAt: true }, orderBy: { createdAt: 'desc' }, take: 5 },
        shipments: {
          select: {
            id: true, carrier: true, trackingNumber: true, trackingUrl: true, status: true, createdAt: true,
            items: { select: { quantity: true, orderItem: { select: { id: true, nameSnapshot: true, skuSnapshot: true } } } },
            events: { where: { eventCode: { in: Object.keys(CUSTOMER_SHIPMENT_EVENT_LABELS) } }, select: { id: true, eventCode: true, occurredAt: true, createdAt: true }, orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }], take: 50 },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!order) throw new NotFoundException('Order not found');
    return {
      ...order,
      subtotalMinor: order.subtotalMinor.toString(),
      discountMinor: order.discountMinor.toString(),
      shippingMinor: order.shippingMinor.toString(),
      taxMinor: order.taxMinor.toString(),
      totalMinor: order.totalMinor.toString(),
      items: order.items.map((item) => ({ ...item, unitAmountMinor: item.unitAmountMinor.toString(), lineAmountMinor: item.lineAmountMinor.toString() })),
      payments: order.payments.map((payment) => ({ ...payment, amountMinor: payment.amountMinor.toString() })),
      shipments: order.shipments.map((shipment) => ({
        id: shipment.id,
        carrier: normalizeCarrierDisplayName(shipment.carrier),
        trackingNumber: normalizeTrackingNumber(shipment.trackingNumber),
        trackingUrl: sanitizeCarrierTrackingUrl(shipment.trackingUrl, process.env.CARRIER_TRACKING_ALLOWED_HOSTS),
        status: shipment.status,
        createdAt: shipment.createdAt.toISOString(),
        items: shipment.items.map((item) => ({
          quantity: item.quantity,
          orderItem: { id: item.orderItem.id, nameSnapshot: item.orderItem.nameSnapshot, skuSnapshot: item.orderItem.skuSnapshot },
        })),
        events: [...shipment.events].reverse().map((event) => toCustomerShipmentEvent(event)),
      })),
    };
  }
}
