import { Document, Schema, model } from 'mongoose';

export type RoomType = 'Standard' | 'Deluxe' | 'Suite' | 'Penthouse';

export interface IRoom extends Document {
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
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  offerTitle?: string;
  offerDescription?: string;
  offerPrice?: number;
}

const roomSchema = new Schema<IRoom>({
  roomNumber: {
    type: String,
    required: [true, 'Room number is required'],
    unique: true,
    trim: true,
  },
  floor: {
    type: Number,
    required: [true, 'Floor is required'],
    min: [1, 'Floor must be between 1 and 3'],
    max: [3, 'Floor must be between 1 and 3'],
  },
  title: {
    type: String,
    required: [true, 'Room title is required'],
    trim: true,
    maxlength: [150, 'Title cannot exceed 150 characters'],
  },
  type: {
    type: String,
    enum: ['Standard', 'Deluxe', 'Suite', 'Penthouse'],
    required: [true, 'Room type is required'],
  },
  pricePerNight: {
    type: Number,
    required: [true, 'Price per night is required'],
    min: [0, 'Price per night cannot be negative'],
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: [1, 'Capacity must be at least 1'],
  },
  sizeSqm: {
    type: Number,
    required: [true, 'Room size is required'],
    min: [1, 'Room size must be at least 1 square metre'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  amenities: {
    type: [String],
    default: [],
  },
  images: {
    type: [String],
    default: [],
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  offerTitle: {
    type: String,
    trim: true,
    maxlength: [120, 'Offer title cannot exceed 120 characters'],
    default: '',
  },
  offerDescription: {
    type: String,
    trim: true,
    maxlength: [500, 'Offer description cannot exceed 500 characters'],
    default: '',
  },
  offerPrice: {
    type: Number,
    min: [0, 'Offer price cannot be negative'],
  },
});

export const Room = model<IRoom>('Room', roomSchema);
