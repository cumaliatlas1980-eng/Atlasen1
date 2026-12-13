export const MAX_CART_LINE_QUANTITY = 10;
export const MAX_CART_LINES = 40;
export const MAX_CART_TOTAL_ITEMS = 80;

export type ExistingCartLine = { variantId: string; quantity: number };
export type CartCapacityResult = { allowed: true } | { allowed: false; reason: 'LINE_LIMIT' | 'ITEM_LIMIT' };

export function isValidCartQuantity(quantity: number): boolean {
  return Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= MAX_CART_LINE_QUANTITY;
}

export function evaluateCartCapacity(
  currentItems: readonly ExistingCartLine[],
  variantId: string,
  targetQuantity: number,
): CartCapacityResult {
  const existingLine = currentItems.some((item) => item.variantId === variantId);
  if (!existingLine && currentItems.length >= MAX_CART_LINES) return { allowed: false, reason: 'LINE_LIMIT' };
  const otherItemCount = currentItems.reduce((sum, item) => sum + (item.variantId === variantId ? 0 : item.quantity), 0);
  if (otherItemCount + targetQuantity > MAX_CART_TOTAL_ITEMS) return { allowed: false, reason: 'ITEM_LIMIT' };
  return { allowed: true };
}
