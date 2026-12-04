export const OPEN_WISHLIST_EVENT = 'caspian:open-wishlist'

export function openWishlist(): void {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(new Event(OPEN_WISHLIST_EVENT))
}
