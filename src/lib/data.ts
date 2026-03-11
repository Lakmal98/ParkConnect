// Firestore data access layer
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  Timestamp 
} from 'firebase/firestore';
import { db } from './firebase';
import type { WhitelistedUser, ParkingSlot, Booking, Availability, UserRole } from './types';
import { format, startOfMonth, endOfMonth } from 'date-fns';

// ============= USERS =============

export async function getUsers(): Promise<WhitelistedUser[]> {
  const snapshot = await getDocs(collection(db, 'users'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WhitelistedUser));
}

export async function getUserById(userId: string): Promise<WhitelistedUser | null> {
  const docRef = doc(db, 'users', userId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as WhitelistedUser;
  }
  return null;
}

export async function createUser(email: string, role: UserRole, uid: string): Promise<void> {
  await addDoc(collection(db, 'users'), {
    email,
    role,
    uid,
    createdAt: Timestamp.now()
  });
}

export async function updateUserRole(userId: string, role: UserRole): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { role });
}

export async function deleteUser(userId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', userId));
}

// ============= PARKING SLOTS =============

export async function getParkingSlots(): Promise<ParkingSlot[]> {
  const snapshot = await getDocs(collection(db, 'parkingSlots'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ParkingSlot));
}

export async function getOwnerParkingSlots(ownerId: string): Promise<ParkingSlot[]> {
  const q = query(collection(db, 'parkingSlots'), where('ownerId', '==', ownerId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ParkingSlot));
}

export async function createParkingSlot(slot: Omit<ParkingSlot, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'parkingSlots'), {
    ...slot,
    createdAt: Timestamp.now()
  });
  return docRef.id;
}

export async function updateParkingSlot(slotId: string, updates: Partial<ParkingSlot>): Promise<void> {
  const slotRef = doc(db, 'parkingSlots', slotId);
  await updateDoc(slotRef, { ...updates, updatedAt: Timestamp.now() });
}

export async function deleteParkingSlot(slotId: string): Promise<void> {
  // Delete slot and all associated availabilities and bookings
  const batch = writeBatch(db);
  
  // Delete slot
  batch.delete(doc(db, 'parkingSlots', slotId));
  
  // Delete availabilities
  const availQ = query(collection(db, 'availabilities'), where('slotId', '==', slotId));
  const availSnap = await getDocs(availQ);
  availSnap.docs.forEach(doc => batch.delete(doc.ref));
  
  // Delete bookings
  const bookingQ = query(collection(db, 'bookings'), where('slotId', '==', slotId));
  const bookingSnap = await getDocs(bookingQ);
  bookingSnap.docs.forEach(doc => batch.delete(doc.ref));
  
  await batch.commit();
}

// ============= BOOKINGS =============

export async function getBookingsForMonth(year: number, month: number): Promise<Booking[]> {
  const start = format(startOfMonth(new Date(year, month)), 'yyyy-MM-dd');
  const end = format(endOfMonth(new Date(year, month)), 'yyyy-MM-dd');
  
  const q = query(
    collection(db, 'bookings'),
    where('date', '>=', start),
    where('date', '<=', end)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
}

export async function getBookingsForSlot(slotId: string, from: Date, to: Date): Promise<Booking[]> {
  const startDate = format(from, 'yyyy-MM-dd');
  const endDate = format(to, 'yyyy-MM-dd');
  
  const q = query(
    collection(db, 'bookings'),
    where('slotId', '==', slotId),
    where('date', '>=', startDate),
    where('date', '<=', endDate)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
}

export async function getUserBookings(userId: string): Promise<Booking[]> {
  const q = query(collection(db, 'bookings'), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
}

export async function createBooking(slotId: string, userId: string, userEmail: string, date: string): Promise<string> {
  // Check if slot is available for this date
  const availQ = query(
    collection(db, 'availabilities'),
    where('slotId', '==', slotId),
    where('date', '==', date),
    where('status', '==', 'available')
  );
  const availSnap = await getDocs(availQ);
  
  if (availSnap.empty) {
    throw new Error('Slot is not available on this date');
  }
  
  // Check if already booked
  const bookingQ = query(
    collection(db, 'bookings'),
    where('slotId', '==', slotId),
    where('date', '==', date)
  );
  const bookingSnap = await getDocs(bookingQ);
  
  if (!bookingSnap.empty) {
    throw new Error('Slot is already booked for this date');
  }
  
  const docRef = await addDoc(collection(db, 'bookings'), {
    slotId,
    userId,
    userEmail,
    date,
    createdAt: Timestamp.now()
  });
  
  return docRef.id;
}

export async function deleteBooking(bookingId: string): Promise<void> {
  await deleteDoc(doc(db, 'bookings', bookingId));
}

// ============= AVAILABILITIES =============

export async function getAvailabilitiesForMonth(year: number, month: number): Promise<Availability[]> {
  const start = format(startOfMonth(new Date(year, month)), 'yyyy-MM-dd');
  const end = format(endOfMonth(new Date(year, month)), 'yyyy-MM-dd');
  
  const q = query(
    collection(db, 'availabilities'),
    where('date', '>=', start),
    where('date', '<=', end)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Availability));
}

export async function getAvailabilitiesForSlot(slotId: string, from: Date, to: Date): Promise<Availability[]> {
  const startDate = format(from, 'yyyy-MM-dd');
  const endDate = format(to, 'yyyy-MM-dd');
  
  const q = query(
    collection(db, 'availabilities'),
    where('slotId', '==', slotId),
    where('date', '>=', startDate),
    where('date', '<=', endDate)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Availability));
}

export async function setAvailability(slotId: string, date: string, status: 'available' | 'unavailable'): Promise<void> {
  const id = `${slotId}_${date}`;
  const docRef = doc(db, 'availabilities', id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    await updateDoc(docRef, { status, updatedAt: Timestamp.now() });
  } else {
    await addDoc(collection(db, 'availabilities'), {
      id,
      slotId,
      date,
      status,
      createdAt: Timestamp.now()
    });
  }
}

export async function toggleAvailability(slotId: string, date: string): Promise<'available' | 'unavailable'> {
  const id = `${slotId}_${date}`;
  const q = query(
    collection(db, 'availabilities'),
    where('slotId', '==', slotId),
    where('date', '==', date)
  );
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    // Create new availability as available by default
    await addDoc(collection(db, 'availabilities'), {
      id,
      slotId,
      date,
      status: 'available',
      createdAt: Timestamp.now()
    });
    return 'available';
  } else {
    const docRef = snapshot.docs[0].ref;
    const currentStatus = snapshot.docs[0].data().status;
    const newStatus = currentStatus === 'available' ? 'unavailable' : 'available';
    await updateDoc(docRef, { status: newStatus, updatedAt: Timestamp.now() });
    return newStatus;
  }
}
