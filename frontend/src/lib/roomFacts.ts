import type { Room, RoomType } from '@/types'

interface RoomFactProfile {
  bedConfiguration: string
  fallbackView: string
  galleryLabels: string[]
}

const ROOM_FACT_PROFILES: Record<RoomType, RoomFactProfile> = {
  Standard: {
    bedConfiguration: '1 Queen Bed',
    fallbackView: 'City Skyline View',
    galleryLabels: ['Main Suite', 'Marble Bathroom', 'Window View', 'Work Desk'],
  },
  Deluxe: {
    bedConfiguration: '1 King Bed',
    fallbackView: 'Caspian Sea View',
    galleryLabels: ['Main Suite', 'Marble Bathroom', 'Window View', 'Private Terrace'],
  },
  Suite: {
    bedConfiguration: '1 King Bed + 1 Sofa Bed',
    fallbackView: 'Caspian Sea View',
    galleryLabels: ['Main Suite', 'Marble Bathroom', 'Living Area', 'Window View'],
  },
  Penthouse: {
    bedConfiguration: '1 King Bed + 1 Sofa Bed',
    fallbackView: 'Panoramic Caspian View',
    galleryLabels: [
      'Grand Salon',
      'Marble Bathroom',
      'Panoramic View',
      'Dining Terrace',
    ],
  },
}

function resolveView(room: Room, fallback: string) {
  const title = room.title.toLowerCase()

  if (
    ['caspian', 'sea', 'harbour', 'seaside', 'sunset', 'horizon'].some((word) =>
      title.includes(word)
    )
  ) {
    return room.type === 'Penthouse' ? 'Panoramic Caspian View' : 'Caspian Sea View'
  }

  if (title.includes('garden')) {
    return 'Garden Courtyard View'
  }

  if (title.includes('mountain')) {
    return 'City & Mountain View'
  }

  if (title.includes('city')) {
    return 'City Skyline View'
  }

  return fallback
}

function resolveOccupancy(capacity: number) {
  if (capacity <= 2) {
    return '2 adults'
  }

  if (capacity === 3) {
    return '2 adults, 1 child'
  }

  return `${capacity} adults`
}

export interface RoomFacts {
  bedConfiguration: string
  occupancy: string
  viewType: string
  size: string
  galleryLabels: string[]
}

export const ROOM_PERKS = [
  'Free Wi-Fi',
  'Taxes Included',
  'Free Cancellation',
] as const

export function getRoomFacts(room: Room): RoomFacts {
  const profile = ROOM_FACT_PROFILES[room.type]

  return {
    bedConfiguration: profile.bedConfiguration,
    occupancy: resolveOccupancy(room.capacity),
    viewType: resolveView(room, profile.fallbackView),
    size: `${room.sizeSqm} m²`,
    galleryLabels: profile.galleryLabels,
  }
}

export function getGalleryLabel(room: Room, index: number) {
  const { galleryLabels } = getRoomFacts(room)
  return galleryLabels[index % galleryLabels.length] ?? 'Suite View'
}
