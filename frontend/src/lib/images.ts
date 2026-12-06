function unsplash(photoId: string, width = 2000): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=85`
}

export const HOTEL_IMAGES = {
  hero: unsplash('1566073771259-6a8506099945', 2400),
  lobby: unsplash('1564501049412-61c2a3083791'),
  coastal: unsplash('1571896349842-33c89424de2d'),
  suite: unsplash('1582719478250-c89cae4dc85b'),
  pool: unsplash('1571003123894-1f0594d2b5d9'),
  spa: unsplash('1544161515-4ab6ce6db874'),
  dining: unsplash('1414235077428-338989a2e8c0'),
  chauffeur: unsplash('1549317661-bd32c8ce0db2'),
  terrace: unsplash('1542314831-068cd1dbfeeb'),
  concierge: unsplash('1611892440504-42a792e24d32'),
}

export const ROOM_FALLBACK_IMAGE = unsplash('1611892440504-42a792e24d32', 1600)

export const INLINE_IMAGE_FALLBACK = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="#0B132B"/><circle cx="640" cy="140" r="56" fill="#C5A059" opacity="0.45"/><path d="M0 470 L230 300 L420 430 L600 250 L800 420 V600 H0 Z" fill="#C5A059" opacity="0.28"/><path d="M0 520 L250 390 L470 510 L650 370 L800 490 V600 H0 Z" fill="#FAF9F6" opacity="0.12"/><text x="400" y="555" fill="#FAF9F6" font-family="Georgia,serif" font-size="38" text-anchor="middle" opacity="0.75">Caspian Horizon</text></svg>'
)}`
