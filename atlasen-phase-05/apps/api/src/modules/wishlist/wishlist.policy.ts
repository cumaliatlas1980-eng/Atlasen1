export const MAX_WISHLIST_ITEMS = 100;

export function canAddWishlistItem(currentCount: number): boolean {
  return Number.isSafeInteger(currentCount) && currentCount >= 0 && currentCount < MAX_WISHLIST_ITEMS;
}
