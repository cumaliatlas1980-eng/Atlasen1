/** Deterministic multi-warehouse reservation allocation. No persistence side effects. */

export interface WarehouseAvailability {
  warehouseId: string;
  warehouseCode: string;
  countryCode: string;
  priority: number;
  onHand: number;
  reserved: number;
  quarantined: number;
}

export interface WarehouseAllocation {
  warehouseId: string;
  warehouseCode: string;
  quantity: number;
}

export type InventoryAllocationErrorCode =
  | 'INVALID_REQUEST'
  | 'INVALID_BALANCE'
  | 'NO_ELIGIBLE_WAREHOUSE'
  | 'INSUFFICIENT_STOCK';

export class InventoryAllocationError extends Error {
  constructor(public readonly code: InventoryAllocationErrorCode, message: string) {
    super(message);
    this.name = 'InventoryAllocationError';
  }
}

function assertSafeNonNegativeInteger(value: number, field: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new InventoryAllocationError('INVALID_BALANCE', `${field} must be a safe non-negative integer`);
  }
}

/**
 * Allocates a requested quantity across eligible warehouses.
 * Priority asc, then stable warehouse code, then warehouse id.
 * The function is all-or-nothing: insufficient aggregate stock returns no partial allocation.
 */
export function allocateAcrossWarehouses(
  balances: readonly WarehouseAvailability[],
  countryCode: string,
  requestedQuantity: number,
): WarehouseAllocation[] {
  if (!/^[A-Z]{2}$/.test(countryCode) || !Number.isSafeInteger(requestedQuantity)
    || requestedQuantity <= 0 || requestedQuantity > 100) {
    throw new InventoryAllocationError('INVALID_REQUEST', 'Country or requested quantity is invalid');
  }

  const eligible = balances.filter((balance) => balance.countryCode === countryCode);
  if (eligible.length === 0) {
    throw new InventoryAllocationError('NO_ELIGIBLE_WAREHOUSE', 'No warehouse is configured for this destination country');
  }

  const seen = new Set<string>();
  const normalized = eligible.map((balance) => {
    if (!balance.warehouseId || !/^[A-Za-z0-9._-]{1,40}$/.test(balance.warehouseCode)
      || !Number.isSafeInteger(balance.priority)) {
      throw new InventoryAllocationError('INVALID_BALANCE', 'Warehouse identity or priority is invalid');
    }
    if (seen.has(balance.warehouseId)) {
      throw new InventoryAllocationError('INVALID_BALANCE', 'Duplicate warehouse balance was supplied');
    }
    seen.add(balance.warehouseId);
    assertSafeNonNegativeInteger(balance.onHand, 'onHand');
    assertSafeNonNegativeInteger(balance.reserved, 'reserved');
    assertSafeNonNegativeInteger(balance.quarantined, 'quarantined');
    if (balance.reserved + balance.quarantined > balance.onHand) {
      throw new InventoryAllocationError('INVALID_BALANCE', 'Reserved and quarantined quantities exceed on-hand stock');
    }
    return {
      warehouseId: balance.warehouseId,
      warehouseCode: balance.warehouseCode,
      priority: balance.priority,
      available: balance.onHand - balance.reserved - balance.quarantined,
    };
  }).sort((a, b) => a.priority - b.priority
    || a.warehouseCode.localeCompare(b.warehouseCode, 'en')
    || a.warehouseId.localeCompare(b.warehouseId, 'en'));

  let remaining = requestedQuantity;
  const allocations: WarehouseAllocation[] = [];
  for (const warehouse of normalized) {
    if (remaining === 0) break;
    const quantity = Math.min(remaining, warehouse.available);
    if (quantity > 0) {
      allocations.push({ warehouseId: warehouse.warehouseId, warehouseCode: warehouse.warehouseCode, quantity });
      remaining -= quantity;
    }
  }

  if (remaining > 0) {
    throw new InventoryAllocationError('INSUFFICIENT_STOCK', 'Aggregate available stock is insufficient');
  }
  return allocations;
}
