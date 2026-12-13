export type OrderStatus =
  | 'PENDING'
  | 'AWAITING_PAYMENT'
  | 'PAID'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'PREPARING'
  | 'PACKED'
  | 'SHIPPED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUND_PENDING'
  | 'PARTIALLY_REFUNDED'
  | 'REFUNDED'
  | 'RETURNED';

const ORDER_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  PENDING: ['AWAITING_PAYMENT', 'CANCELLED'],
  AWAITING_PAYMENT: ['PAID', 'CANCELLED', 'REFUND_PENDING'],
  PAID: ['CONFIRMED', 'PROCESSING', 'CANCELLED', 'REFUND_PENDING'],
  CONFIRMED: ['PROCESSING', 'CANCELLED', 'REFUND_PENDING'],
  PROCESSING: ['PREPARING', 'REFUND_PENDING'],
  PREPARING: ['PACKED', 'REFUND_PENDING'],
  PACKED: ['SHIPPED', 'REFUND_PENDING'],
  SHIPPED: ['IN_TRANSIT', 'DELIVERED', 'REFUND_PENDING'],
  IN_TRANSIT: ['DELIVERED', 'RETURNED', 'REFUND_PENDING'],
  DELIVERED: ['RETURNED', 'REFUND_PENDING'],
  // A verified late payment can turn a cancelled order into a refund obligation.
  CANCELLED: ['REFUND_PENDING'],
  REFUND_PENDING: ['PARTIALLY_REFUNDED', 'REFUNDED'],
  PARTIALLY_REFUNDED: ['REFUNDED'],
  REFUNDED: [],
  RETURNED: ['REFUND_PENDING', 'REFUNDED'],
};

export interface OrderTransitionDecision {
  readonly allowed: boolean;
  readonly from: OrderStatus;
  readonly to: OrderStatus;
  readonly reason: 'allowed' | 'same-state' | 'terminal-state' | 'invalid-transition';
}

export function decideOrderTransition(from: OrderStatus, to: OrderStatus): OrderTransitionDecision {
  if (from === to) return { allowed: false, from, to, reason: 'same-state' };
  if (ORDER_TRANSITIONS[from].includes(to)) return { allowed: true, from, to, reason: 'allowed' };
  if (ORDER_TRANSITIONS[from].length === 0) return { allowed: false, from, to, reason: 'terminal-state' };
  return { allowed: false, from, to, reason: 'invalid-transition' };
}

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  return decideOrderTransition(from, to).allowed;
}

export function assertOrderTransition(from: OrderStatus, to: OrderStatus): void {
  const decision = decideOrderTransition(from, to);
  if (!decision.allowed) {
    throw new Error(`Order transition ${from} -> ${to} is not allowed (${decision.reason})`);
  }
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return ORDER_TRANSITIONS[status].length === 0;
}
