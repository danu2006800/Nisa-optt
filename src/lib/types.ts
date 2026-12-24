import type { Timestamp } from 'firebase/firestore';

export type ProductCategory = 'spectacles' | 'sunglasses';

export const SPECTACLES_SUBCATEGORIES = [
  "Men's Frames",
  "Women's Frames",
  "Kids' Frames",
  'Computer Glasses',
  'Premium Frames',
] as const;

export const SUNGLASSES_SUBCATEGORIES = [
  "Men's Sunglasses",
  "Women's Sunglasses",
  'Aviators',
  'Wayfarers',
  'Round Sunglasses',
  'Premium Sunglasses',
] as const;

export const FIELD_LIMITS = {
  productNameMin: 2,
  productNameMax: 120,
  subcategoryMin: 2,
  subcategoryMax: 60,
  priceMin: 0,
  priceMax: 1000000,
  descriptionMax: 1500,
  imageUrlMax: 2000,
  storagePathMax: 500,
  customerNameMin: 2,
  customerNameMax: 100,
  phoneMin: 7,
  phoneMax: 20,
  dateMin: 8,
  dateMax: 30,
  timeMin: 2,
  timeMax: 40,
  appointmentMessageMax: 1000,
  enquiryMessageMin: 3,
  enquiryMessageMax: 1200,
  businessNameMin: 2,
  businessNameMax: 100,
  addressMin: 5,
  addressMax: 300,
  whatsappMax: 25,
  emailMax: 120,
  openingHoursMax: 300,
  socialUrlMax: 300,
  mapsUrlMax: 500,
  logoUrlMax: 2000,
} as const;

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  subcategory: string;
  price: number;
  description: string;
  imageUrl: string;
  storagePath?: string;
  available: boolean;
  isSample?: boolean;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed';

export interface Appointment {
  id: string;
  customerName: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  status: AppointmentStatus;
  userId?: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CustomerProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: 'customer';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface WishlistItem {
  productId: string;
  name: string;
  category: ProductCategory;
  subcategory: string;
  price: number;
  imageUrl: string;
  description?: string;
  isSample?: boolean;
  addedAt: Timestamp | null;
}

export type EnquiryStatus = 'new' | 'reviewed';

export interface ContactEnquiry {
  id: string;
  name: string;
  phone: string;
  message: string;
  status: EnquiryStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface StoreSettings {
  businessName: string;
  address: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  openingHours: string;
  instagramUrl: string;
  facebookUrl: string;
  googleMapsUrl: string;
  logoUrl: string;
  storefrontPhotoUrl?: string;
  displayWallPhotoUrl?: string;
  eyeExamPhotoUrl?: string;
  updatedAt?: Timestamp | null;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: 'admin';
  addedAt: Timestamp | null;
}

export const OWNER_ADMIN_EMAIL = 'd23006801@gmail.com';
