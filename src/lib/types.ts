import type { User as FirebaseUser } from 'firebase/auth';

export type UserRole = 'admin' | 'owner' | 'user';

export interface User extends FirebaseUser {
  role: UserRole;
}

export interface WhitelistedUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface ParkingSlot {
  id: string;
  name: string;
  location: string;
  description: string;
  ownerId: string;
  ownerName?: string;
}

export interface Booking {
  id: string;
  slotId: string;
  userId: string;
  userEmail?: string;
  date: string; // YYYY-MM-DD
}

export interface Availability {
  id: string; // slotId_YYYY-MM-DD
  slotId: string;
  date: string; // YYYY-MM-DD
  status: 'available' | 'unavailable';
}
