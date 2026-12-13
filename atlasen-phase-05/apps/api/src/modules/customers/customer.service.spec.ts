import { BadRequestException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AtlasenDatabase } from '@atlasen/database';
import { CustomerService } from './customer.service';

function makeOrder(id: string, shipmentItems: Array<{ quantity: number; status: string }>, returnItems: number[] = []) {
  return {
    id,
    orderNumber: `AT-${id}`,
    status: 'DELIVERED',
    createdAt: new Date('2026-12-01T00:00:00.000Z'),
    items: [{
      id: `line-${id}`,
      nameSnapshot: 'Test item',
      quantity: 4,
      shipmentItems: shipmentItems.map((item) => ({ quantity: item.quantity, shipment: { status: item.status } })),
      returnItems: returnItems.map((quantity) => ({ quantity })),
    }],
  };
}

function makeService() {
  const database = {
    order: {
      findFirst: vi.fn(),
      findMany: vi.fn(),
    },
  } as unknown as AtlasenDatabase;
  return { service: new CustomerService(database), database };
}

afterEach(() => vi.clearAllMocks());

describe('CustomerService.listReturnEligibleOrders', () => {
  it('computes return selection from delivered quantities and all non-rejected return items', async () => {
    const { service, database } = makeService();
    (database.order.findMany as unknown as ReturnType<typeof vi.fn>).mockResolvedValue([
      makeOrder('order-1', [
        { quantity: 2, status: 'DELIVERED' },
        { quantity: 1, status: 'IN_TRANSIT' },
        { quantity: 2, status: 'DELIVERED' },
      ], [1, 1]),
    ]);

    const result = await service.listReturnEligibleOrders('customer-1');

    expect(result).toEqual({
      items: [{
        id: 'order-1', orderNumber: 'AT-order-1', status: 'DELIVERED',
        items: [{
          id: 'line-order-1', nameSnapshot: 'Test item', quantity: 4,
          deliveredQuantity: 4, alreadyRequestedQuantity: 2, remainingReturnSelectionQuantity: 2,
        }],
      }],
      nextCursor: null,
    });
    expect(database.order.findMany).toHaveBeenCalledWith(expect.objectContaining({ take: 21, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] }));
  });

  it('caps carrier-confirmed delivery quantities at the ordered quantity', async () => {
    const { service, database } = makeService();
    (database.order.findMany as unknown as ReturnType<typeof vi.fn>).mockResolvedValue([
      makeOrder('order-2', [
        { quantity: 4, status: 'DELIVERED' },
        { quantity: 4, status: 'DELIVERED' },
      ]),
    ]);

    const result = await service.listReturnEligibleOrders('customer-1');
    expect(result.items[0]?.items[0]?.deliveredQuantity).toBe(4);
    expect(result.items[0]?.items[0]?.remainingReturnSelectionQuantity).toBe(4);
  });

  it('validates cursor ownership before querying the next page', async () => {
    const { service, database } = makeService();
    (database.order.findFirst as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(null);

    await expect(service.listReturnEligibleOrders('customer-1', 'foreign-order-id')).rejects.toBeInstanceOf(BadRequestException);
    expect(database.order.findMany).not.toHaveBeenCalled();
  });

  it('uses a bounded 20-order page and returns the last visible order as cursor', async () => {
    const { service, database } = makeService();
    const page = Array.from({ length: 21 }, (_, index) => makeOrder(`order-${index + 1}`, [{ quantity: 1, status: 'DELIVERED' }]));
    (database.order.findMany as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(page);

    const result = await service.listReturnEligibleOrders('customer-1');
    expect(result.items).toHaveLength(20);
    expect(result.nextCursor).toBe('order-20');
  });
});
