// This file will contain functions to fetch data from Firestore.
// For now, it provides mock data for demonstration purposes.

import type { WhitelistedUser, ParkingSlot, Booking, Availability, UserRole } from './types';
import { addDays, format } from 'date-fns';

// Mock Data
const mockUsers: WhitelistedUser[] = [
  { id: 'admin-user-id', email: 'admin@example.com', role: 'admin' },
  { id: 'owner-user-id', email: 'owner@example.com', role: 'owner' },
  { id: 'user-user-id', email: 'user@example.com', role: 'user' },
];

const mockSlots: ParkingSlot[] = Array.from({ length: 5 }, (_, i) => ({
  id: `slot-${i + 1}`,
  name: `Parking Slot #${i + 1}`,
  location: `Level ${Math.floor(i / 2) + 1}, Spot ${i + 1}`,
  description: 'Covered parking, close to the elevator.',
  ownerId: 'owner-user-id',
  ownerName: 'owner@example.com',
}));

const today = new Date();
const mockBookings: Booking[] = [
  { id: 'booking-1', slotId: 'slot-1', userId: 'user-user-id', date: format(addDays(today, 2), 'yyyy-MM-dd') },
  { id: 'booking-2', slotId: 'slot-3', userId: 'another-user-id', date: format(addDays(today, 4), 'yyyy-MM-dd') },
];

const mockAvailabilities: Availability[] = [
  // Slot 1 is available for the next 5 days, except where booked
  ...Array.from({ length: 5 }, (_, i) => ({ id: `slot-1_${format(addDays(today, i), 'yyyy-MM-dd')}`, slotId: 'slot-1', date: format(addDays(today, i), 'yyyy-MM-dd'), status: 'available' as const })),
  // Slot 2 is unavailable for the next week
  ...Array.from({ length: 7 }, (_, i) => ({ id: `slot-2_${format(addDays(today, i), 'yyyy-MM-dd')}`, slotId: 'slot-2', date: format(addDays(today, i), 'yyyy-MM-dd'), status: 'unavailable' as const })),
  // Slot 3 is available for the next 14 days
  ...Array.from({ length: 14 }, (_, i) => ({ id: `slot-3_${format(addDays(today, i), 'yyyy-MM-dd')}`, slotId: 'slot-3', date: format(addDays(today, i), 'yyyy-MM-dd'), status: 'available' as const })),
];


// Mock Firestore fetching functions
export async function getUsers(): Promise<WhitelistedUser[]> {
  // In a real app, you would fetch from Firestore:
  // const snapshot = await getDocs(collection(db, 'users'));
  // return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WhitelistedUser));
  return Promise.resolve(mockUsers);
}

export async function getParkingSlots(): Promise<ParkingSlot[]> {
  return Promise.resolve(mockSlots);
}

export async function getOwnerParkingSlots(ownerId: string): Promise<ParkingSlot[]> {
  return Promise.resolve(mockSlots.filter(s => s.ownerId === ownerId));
}

export async function getBookingsForMonth(year: number, month: number): Promise<Booking[]> {
  // Real app: Query bookings for the given month
  return Promise.resolve(mockBookings);
}

export async function getAvailabilitiesForMonth(year: number, month: number): Promise<Availability[]> {
  // Real app: Query availabilities for the given month
  return Promise.resolve(mockAvailabilities);
}

export async function getBookingsForSlot(slotId: string, from: Date, to: Date): Promise<Booking[]> {
    return Promise.resolve(mockBookings.filter(b => b.slotId === slotId));
}

export async function getAvailabilitiesForSlot(slotId: string, from: Date, to: Date): Promise<Availability[]> {
    return Promise.resolve(mockAvailabilities.filter(a => a.slotId === slotId));
}
