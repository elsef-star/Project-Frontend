import 'dotenv/config';
import { Types } from 'mongoose';
import { connectDB, disconnectDB } from '../config/db';
import {
  Booking,
  BookingStatus,
  IBookingExtras,
  IBooking,
} from '../models/Booking';
import { IRoom, Room, RoomType } from '../models/Room';
import { User } from '../models/User';
import { calculateBookingTotal } from './pricing';
import { calculateNights } from './validation';

const IMAGE_QUERY = '?auto=format&fit=crop&w=1600&q=80';

function unsplash(photoId: string): string {
  return `https://images.unsplash.com/photo-${photoId}${IMAGE_QUERY}`;
}

interface RoomSeed {
  roomNumber: string;
  floor: number;
  title: string;
  type: RoomType;
  pricePerNight: number;
  capacity: number;
  sizeSqm: number;
  description: string;
  amenities: string[];
  images: string[];
  isActive: boolean;
}

const roomsData: RoomSeed[] = [
  {
    roomNumber: '101',
    floor: 1,
    title: 'Harbour View Standard',
    type: 'Standard',
    pricePerNight: 180,
    capacity: 2,
    sizeSqm: 28,
    description:
      'A refined retreat with panoramic harbour views, a plush queen bed, and a marble bathroom stocked with Caspian Botanics amenities.',
    amenities: ['Wi-Fi', 'Air Conditioning', 'Sea View', 'Queen Bed', 'Smart TV', 'Mini Bar'],
    images: [
      unsplash('1611892440504-42a792e24d32'),
      unsplash('1590490360182-c33d57733427'),
      unsplash('1582719478250-c89cae4dc85b'),
    ],
    isActive: true,
  },
  {
    roomNumber: '102',
    floor: 1,
    title: 'Garden Courtyard Standard',
    type: 'Standard',
    pricePerNight: 195,
    capacity: 2,
    sizeSqm: 30,
    description:
      'Open onto our tranquil inner courtyard from this serene room, featuring a king bed, rain shower, and a private seating nook.',
    amenities: ['Wi-Fi', 'Air Conditioning', 'Garden View', 'King Bed', 'Nespresso', 'Rain Shower'],
    images: [
      unsplash('1566665797739-1674de7a421a'),
      unsplash('1618773928121-c32242e63f39'),
      unsplash('1591088398332-8a7791972843'),
    ],
    isActive: true,
  },
  {
    roomNumber: '103',
    floor: 1,
    title: 'Caspian Breeze Standard',
    type: 'Standard',
    pricePerNight: 210,
    capacity: 2,
    sizeSqm: 31,
    description:
      'Breezy coastal tones, a furnished balcony, and thoughtful touches make this room an effortless choice for a restorative city escape.',
    amenities: ['Wi-Fi', 'Air Conditioning', 'Balcony', 'Queen Bed', 'Mini Bar', 'Smart TV'],
    images: [
      unsplash('1578683010236-d716f9a3f461'),
      unsplash('1564501049412-61c2a3083791'),
      unsplash('1631049307264-da0ec9d70304'),
    ],
    isActive: true,
  },
  {
    roomNumber: '104',
    floor: 1,
    title: 'City Lights Standard',
    type: 'Standard',
    pricePerNight: 225,
    capacity: 3,
    sizeSqm: 33,
    description:
      'A stylish corner room with floor-to-ceiling windows, a comfortable king bed, and a compact sofa bed ideal for a small family.',
    amenities: ['Wi-Fi', 'Air Conditioning', 'City View', 'King Bed', 'Sofa Bed', 'Mini Bar'],
    images: [
      unsplash('1595576508898-0ad5c879a061'),
      unsplash('1551882547-ff40c63fe5fa'),
      unsplash('1445019980597-93fa8acb246c'),
    ],
    isActive: true,
  },
  {
    roomNumber: '201',
    floor: 2,
    title: 'Golden Hour Deluxe',
    type: 'Deluxe',
    pricePerNight: 340,
    capacity: 3,
    sizeSqm: 44,
    description:
      'Warm golden-hour light fills this spacious deluxe room, complete with a king bed, lounge seating, and an oversized soaking tub.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'Sea View',
      'King Bed',
      'Soaking Tub',
      'Nespresso',
      'Mini Bar',
    ],
    images: [
      unsplash('1571896349842-33c89424de2d'),
      unsplash('1584132967334-10e028bd69f7'),
      unsplash('1590381105924-c72589b9ef3f'),
    ],
    isActive: true,
  },
  {
    roomNumber: '202',
    floor: 2,
    title: 'Seaside Serenity Deluxe',
    type: 'Deluxe',
    pricePerNight: 360,
    capacity: 3,
    sizeSqm: 46,
    description:
      'Designed around the sea breeze, this deluxe sanctuary offers a private terrace, a cloud-soft king bed, and a spa-inspired bathroom.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'Sea View',
      'Private Terrace',
      'King Bed',
      'Rain Shower',
      'Bathrobes',
    ],
    images: [
      unsplash('1560200353-ce0a76b1d438'),
      unsplash('1615874959474-d609969a20ed'),
      unsplash('1598928506311-c55ded91a20c'),
    ],
    isActive: true,
  },
  {
    roomNumber: '203',
    floor: 2,
    title: 'Mountain Crest Deluxe',
    type: 'Deluxe',
    pricePerNight: 320,
    capacity: 2,
    sizeSqm: 42,
    description:
      'A quiet, nature-inspired retreat with mountain views, a king bed, a reading lounge, and a deep freestanding bathtub.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'Mountain View',
      'King Bed',
      'Freestanding Tub',
      'Nespresso',
      'Work Desk',
    ],
    images: [
      unsplash('1590490360182-c33d57733427'),
      unsplash('1582719478250-c89cae4dc85b'),
      unsplash('1611892440504-42a792e24d32'),
    ],
    isActive: true,
  },
  {
    roomNumber: '204',
    floor: 2,
    title: 'Sunset Terrace Deluxe',
    type: 'Deluxe',
    pricePerNight: 380,
    capacity: 3,
    sizeSqm: 48,
    description:
      'Savour sunset views from a generous private terrace, then unwind in a king bedroom with a walk-in rain shower and curated minibar.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'Sunset View',
      'Private Terrace',
      'King Bed',
      'Rain Shower',
      'Mini Bar',
    ],
    images: [
      unsplash('1618773928121-c32242e63f39'),
      unsplash('1566665797739-1674de7a421a'),
      unsplash('1591088398332-8a7791972843'),
    ],
    isActive: true,
  },
  {
    roomNumber: '301',
    floor: 3,
    title: 'Caspian Grand Suite',
    type: 'Suite',
    pricePerNight: 590,
    capacity: 4,
    sizeSqm: 70,
    description:
      'Our signature suite pairs a separate living room with sweeping sea views, a king bedroom, and a marble bathroom with a jacuzzi.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'Sea View',
      'Separate Living Room',
      'King Bed',
      'Jacuzzi',
      'Butler Service',
      'Nespresso',
    ],
    images: [
      unsplash('1582719478250-c89cae4dc85b'),
      unsplash('1611892440504-42a792e24d32'),
      unsplash('1590490360182-c33d57733427'),
    ],
    isActive: true,
  },
  {
    roomNumber: '302',
    floor: 3,
    title: 'Royal Horizon Suite',
    type: 'Suite',
    pricePerNight: 650,
    capacity: 4,
    sizeSqm: 76,
    description:
      'A dramatic corner suite with a wraparound horizon view, a dining area for four, and an indulgent spa bathroom with a private steam room.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'Panoramic View',
      'Dining Area',
      'King Bed',
      'Steam Room',
      'Butler Service',
      'Walk-In Wardrobe',
    ],
    images: [
      unsplash('1564501049412-61c2a3083791'),
      unsplash('1578683010236-d716f9a3f461'),
      unsplash('1631049307264-da0ec9d70304'),
    ],
    isActive: true,
  },
  {
    roomNumber: '303',
    floor: 3,
    title: 'Marble Sky Suite',
    type: 'Suite',
    pricePerNight: 560,
    capacity: 4,
    sizeSqm: 65,
    description:
      'Calacatta marble, soft neutral textiles, and a glass-walled living space define this elegant suite with a private balcony and jacuzzi.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'City View',
      'Private Balcony',
      'King Bed',
      'Jacuzzi',
      'Nespresso',
      'Bathrobes',
    ],
    images: [
      unsplash('1595576508898-0ad5c879a061'),
      unsplash('1551882547-ff40c63fe5fa'),
      unsplash('1445019980597-93fa8acb246c'),
    ],
    isActive: true,
  },
  {
    roomNumber: '304',
    floor: 3,
    title: 'Presidential Caspian Penthouse',
    type: 'Penthouse',
    pricePerNight: 1450,
    capacity: 6,
    sizeSqm: 140,
    description:
      'The crown of Caspian Horizon: a two-bedroom penthouse with a private rooftop terrace, grand living room, dining salon, and dedicated butler.',
    amenities: [
      'Wi-Fi',
      'Air Conditioning',
      'Panoramic Sea View',
      'Private Rooftop Terrace',
      'Two Bedrooms',
      'Dining Salon',
      'Private Jacuzzi',
      'Butler Service',
      'Chauffeur',
    ],
    images: [
      unsplash('1571896349842-33c89424de2d'),
      unsplash('1584132967334-10e028bd69f7'),
      unsplash('1590381105924-c72589b9ef3f'),
    ],
    isActive: true,
  },
];

function startOfUtcDay(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function makeBooking(
  user: Types.ObjectId,
  room: IRoom,
  checkIn: Date,
  checkOut: Date,
  guests: number,
  extras: IBookingExtras,
  status: BookingStatus,
  specialRequests?: string
): Partial<IBooking> {
  const nights = calculateNights(checkIn, checkOut);

  return {
    user,
    room: room._id,
    checkIn,
    checkOut,
    guests,
    extras,
    totalPrice: calculateBookingTotal(room.pricePerNight, nights, extras),
    status,
    specialRequests,
    createdAt: new Date(),
  };
}

async function seedDatabase(): Promise<void> {
  const reset = process.argv.includes('--reset');

  try {
    await connectDB();

    if (reset) {
      console.log('Clearing existing users, rooms and bookings...');
      await Promise.all([
        Booking.deleteMany({}),
        Room.deleteMany({}),
        User.deleteMany({}),
      ]);
    } else {
      const [userCount, roomCount, bookingCount] = await Promise.all([
        User.countDocuments(),
        Room.countDocuments(),
        Booking.countDocuments(),
      ]);

      if (userCount + roomCount + bookingCount > 0) {
        console.log(
          'Database already contains data. Run "npm run seed:reset" to wipe and reseed.'
        );
        return;
      }
    }

    const admin = await User.create({
      name: 'Caspian Horizon Admin',
      email: 'admin@caspianhotel.com',
      password: 'Admin123!',
      role: 'admin',
    });

    const guest = await User.create({
      name: 'Demo Guest',
      email: 'guest@caspianhotel.com',
      password: 'Guest123!',
      role: 'user',
    });

    const rooms = await Room.insertMany(roomsData);
    const roomsByNumber = new Map(rooms.map((room) => [room.roomNumber, room]));

    const getRoom = (roomNumber: string): IRoom => {
      const room = roomsByNumber.get(roomNumber);

      if (!room) {
        throw new Error(`Seed error: room ${roomNumber} was not created.`);
      }

      return room;
    };

    const today = startOfUtcDay();

    const bookings = await Booking.insertMany([
      makeBooking(
        admin._id as Types.ObjectId,
        getRoom('101'),
        addDays(today, -2),
        addDays(today, 1),
        2,
        { breakfast: true, airportTransfer: false, spaAccess: true },
        'confirmed',
        'Please prepare a quiet room away from the elevator.'
      ),
      makeBooking(
        guest._id as Types.ObjectId,
        getRoom('201'),
        addDays(today, 2),
        addDays(today, 5),
        2,
        { breakfast: true, airportTransfer: true, spaAccess: false },
        'confirmed',
        'Late check-in around 11 PM.'
      ),
      makeBooking(
        guest._id as Types.ObjectId,
        getRoom('301'),
        addDays(today, 10),
        addDays(today, 14),
        3,
        { breakfast: true, airportTransfer: true, spaAccess: true },
        'pending',
        'Celebrating an anniversary. A chilled bottle of champagne would be lovely.'
      ),
      makeBooking(
        admin._id as Types.ObjectId,
        getRoom('304'),
        addDays(today, 20),
        addDays(today, 23),
        4,
        { breakfast: true, airportTransfer: true, spaAccess: true },
        'confirmed',
        'Please arrange a private airport transfer for four guests.'
      ),
    ]);

    console.log('Seed complete.');
    console.log(`Users: ${2}, rooms: ${rooms.length}, bookings: ${bookings.length}`);
    console.log('Admin login: admin@caspianhotel.com / Admin123!');
    console.log('Guest login: guest@caspianhotel.com / Guest123!');
  } catch (error) {
    console.error('Database seeding failed:', error);
    process.exitCode = 1;
  } finally {
    try {
      await disconnectDB();
    } catch (error) {
      console.error('Error while disconnecting from MongoDB:', error);
    }
  }
}

void seedDatabase();
