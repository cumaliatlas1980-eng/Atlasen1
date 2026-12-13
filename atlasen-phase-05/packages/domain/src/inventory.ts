export interface StockPosition {
  readonly onHand: number;
  readonly reserved: number;
  readonly quarantined: number;
}

export function availableStock(position: StockPosition): number {
  for (const value of Object.values(position)) {
    if (!Number.isSafeInteger(value) || value < 0) throw new Error('Stock quantities must be non-negative safe integers');
  }
  if (position.reserved + position.quarantined > position.onHand) {
    throw new Error('Inventory invariant violated: reserved and quarantined stock exceed on-hand stock');
  }
  return position.onHand - position.reserved - position.quarantined;
}

export function canReserve(position: StockPosition, quantity: number): boolean {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) return false;
  return availableStock(position) >= quantity;
}
