import { capDeliveredQuantity } from './return.policy';

/** The UI may use this as a selection hint; the return transaction re-checks quantities authoritatively. */
export function getRemainingReturnSelectionQuantity(deliveredQuantity: number, alreadyRequestedQuantity: number): number {
  if (!Number.isSafeInteger(deliveredQuantity) || deliveredQuantity < 0
    || !Number.isSafeInteger(alreadyRequestedQuantity) || alreadyRequestedQuantity < 0) return 0;
  return Math.max(0, deliveredQuantity - alreadyRequestedQuantity);
}

export type ShipmentQuantityEvidence = { quantity: number; status: string };

/** Counts only carrier-confirmed deliveries and never exposes more than the order quantity. */
export function calculateDeliveredQuantity(orderQuantity: number, shipments: readonly ShipmentQuantityEvidence[]): number {
  if (!Number.isSafeInteger(orderQuantity) || orderQuantity < 1 || !Array.isArray(shipments)) return 0;
  let delivered = 0;
  for (const shipment of shipments) {
    if (!Number.isSafeInteger(shipment.quantity) || shipment.quantity < 1 || typeof shipment.status !== 'string') return 0;
    if (shipment.status === 'DELIVERED') delivered = Math.min(orderQuantity, delivered + shipment.quantity);
  }
  return capDeliveredQuantity(orderQuantity, delivered);
}
