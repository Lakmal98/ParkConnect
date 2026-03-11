# Firestore Database Setup Guide

This document describes the Firestore database structure for the ParkConnect application.

## Collections

### 1. `users` Collection

Stores whitelisted users with their roles. Only users in this collection can sign in to the application.

**Document Structure:**
```typescript
{
  email: string;           // User's Gmail address
  role: 'admin' | 'owner' | 'user';  // User role
  uid: string;             // Firebase Auth UID (optional, for reference)
  createdAt: Timestamp;    // Creation timestamp
}
```

**Example Document:**
```json
{
  "email": "john.doe@gmail.com",
  "role": "owner",
  "uid": "firebase-auth-uid",
  "createdAt": "2024-03-11T10:00:00Z"
}
```

**Indexes Required:**
- Single field index on `email` (ascending)
- Single field index on `role` (ascending)

---

### 2. `parkingSlots` Collection

Stores parking slot information.

**Document Structure:**
```typescript
{
  name: string;            // Slot name (e.g., "Parking Slot #1")
  location: string;        // Location description (e.g., "Level P2, Section B")
  description: string;     // Additional details
  ownerId: string;         // Reference to owner's Firebase Auth UID
  ownerName: string;       // Owner's email for display
  createdAt: Timestamp;    // Creation timestamp
  updatedAt?: Timestamp;   // Last update timestamp
}
```

**Example Document:**
```json
{
  "name": "Parking Slot #1",
  "location": "Level 1, Spot A",
  "description": "Covered parking, close to elevator",
  "ownerId": "firebase-auth-uid-owner",
  "ownerName": "owner@gmail.com",
  "createdAt": "2024-03-11T10:00:00Z"
}
```

**Indexes Required:**
- Single field index on `ownerId` (ascending)

---

### 3. `availabilities` Collection

Stores owner availability settings for parking slots.

**Document Structure:**
```typescript
{
  id: string;              // Composite ID: "{slotId}_{date}"
  slotId: string;          // Reference to parking slot document ID
  date: string;            // Date in YYYY-MM-DD format
  status: 'available' | 'unavailable';  // Availability status
  createdAt: Timestamp;    // Creation timestamp
  updatedAt?: Timestamp;   // Last update timestamp
}
```

**Example Document:**
```json
{
  "id": "slot-123_2024-03-15",
  "slotId": "slot-123",
  "date": "2024-03-15",
  "status": "available",
  "createdAt": "2024-03-11T10:00:00Z"
}
```

**Indexes Required (Composite):**
- Composite index: `slotId` (ascending) + `date` (ascending)
- Composite index: `date` (ascending) + `status` (ascending)

---

### 4. `bookings` Collection

Stores user bookings for parking slots.

**Document Structure:**
```typescript
{
  slotId: string;          // Reference to parking slot document ID
  userId: string;          // Reference to user's Firebase Auth UID
  userEmail: string;       // User's email for display
  date: string;            // Date in YYYY-MM-DD format
  createdAt: Timestamp;    // Booking creation timestamp
}
```

**Example Document:**
```json
{
  "slotId": "slot-123",
  "userId": "firebase-auth-uid-user",
  "userEmail": "user@gmail.com",
  "date": "2024-03-15",
  "createdAt": "2024-03-11T10:00:00Z"
}
```

**Indexes Required (Composite):**
- Composite index: `slotId` (ascending) + `date` (ascending)
- Composite index: `userId` (ascending) + `date` (ascending)
- Single field index on `date` (ascending)

---

## Firestore Rules

Here are the security rules for the Firestore database:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is authenticated
    function isSignedIn() {
      return request.auth != null;
    }
    
    // Helper function to get user document
    function getUserData() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
    }
    
    // Helper function to check user role
    function hasRole(role) {
      return isSignedIn() && getUserData().role == role;
    }
    
    // Users collection - only admins can write
    match /users/{userId} {
      allow read: if isSignedIn();
      allow write: if hasRole('admin');
    }
    
    // Parking slots - admins can write, everyone can read
    match /parkingSlots/{slotId} {
      allow read: if isSignedIn();
      allow create: if hasRole('admin');
      allow update, delete: if hasRole('admin');
    }
    
    // Availabilities - owners can write their own, everyone can read
    match /availabilities/{availabilityId} {
      allow read: if isSignedIn();
      allow create, update: if isSignedIn() && (
        hasRole('admin') || 
        get(/databases/$(database)/documents/parkingSlots/$(request.resource.data.slotId)).data.ownerId == request.auth.uid
      );
      allow delete: if hasRole('admin');
    }
    
    // Bookings - users can create their own, owners can view theirs
    match /bookings/{bookingId} {
      allow read: if isSignedIn();
      allow create: if isSignedIn() && request.resource.data.userId == request.auth.uid;
      allow delete: if isSignedIn() && (
        hasRole('admin') || 
        resource.data.userId == request.auth.uid
      );
    }
  }
}
```

---

## Initial Setup Steps

### 1. Create the Collections

No need to manually create collections - they will be created automatically when the first document is added.

### 2. Add Initial Admin User

After your first login attempt (which will fail), manually add your user to Firestore:

1. Go to Firebase Console → Firestore Database
2. Click "Start collection"
3. Collection ID: `users`
4. Add your first document:
   ```
   Document ID: [your-firebase-auth-uid]
   Fields:
     - email: "your-email@gmail.com"
     - role: "admin"
     - createdAt: [current timestamp]
   ```

### 3. Set up Firestore Indexes

Go to Firebase Console → Firestore Database → Indexes tab and create the following composite indexes:

**For `availabilities` collection:**
1. Fields: `slotId` (Ascending) + `date` (Ascending)
2. Fields: `date` (Ascending) + `status` (Ascending)

**For `bookings` collection:**
1. Fields: `slotId` (Ascending) + `date` (Ascending)
2. Fields: `userId` (Ascending) + `date` (Ascending)

### 4. Apply Security Rules

Copy the security rules from above and paste them in Firebase Console → Firestore Database → Rules tab.

---

## Testing the Setup

After setup, you should be able to:

1. **Login as Admin**: Add users and parking slots
2. **Login as Owner**: Set availability for assigned slots
3. **Login as Regular User**: View available slots and make bookings

### Sample Test Data

**Admin User:**
```json
{
  "email": "admin@gmail.com",
  "role": "admin"
}
```

**Owner User:**
```json
{
  "email": "owner@gmail.com",
  "role": "owner"
}
```

**Regular User:**
```json
{
  "email": "user@gmail.com",
  "role": "user"
}
```

---

## Important Notes

1. **Authentication First**: Users must be in the `users` collection to sign in. The app checks this during login.

2. **Max 10 Slots**: The UI is designed for a maximum of 10 parking slots.

3. **2-Week Window**: Owners can set availability up to 2 weeks in advance.

4. **No Double Booking**: The system prevents double bookings automatically.

5. **Booking Restrictions**: Users cannot book:
   - Slots not marked as available by the owner
   - Already booked dates
   - Past dates

6. **Owner Cannot Change Booked Dates**: If a slot is booked, owners cannot change its availability status for that date.
