# ParkConnect - Quick Start Guide

This guide will help you set up and deploy the ParkConnect application.

## Prerequisites

- Node.js 18+ installed
- Firebase project created
- Git installed

## Step 1: Firebase Project Setup

### 1.1 Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: "ParkConnect" (or your preferred name)
4. Follow the wizard to complete setup

### 1.2 Enable Authentication
1. In Firebase Console, go to **Authentication**
2. Click "Get Started"
3. Enable **Google** sign-in provider
4. Add your authorized domain

### 1.3 Create Firestore Database
1. In Firebase Console, go to **Firestore Database**
2. Click "Create Database"
3. Choose **Production mode**
4. Select your region (choose closest to your users)

### 1.4 Deploy Security Rules
1. Go to Firestore Database → Rules
2. Copy the rules from [docs/FIRESTORE_SETUP.md](./FIRESTORE_SETUP.md)
3. Paste and publish

### 1.5 Create Firestore Indexes
Create these composite indexes in Firestore Database → Indexes:

**Index 1: availabilities**
- Collection: `availabilities`
- Fields: `slotId` (Ascending) + `date` (Ascending)

**Index 2: availabilities**
- Collection: `availabilities`
- Fields: `date` (Ascending) + `status` (Ascending)

**Index 3: bookings**
- Collection: `bookings`
- Fields: `slotId` (Ascending) + `date` (Ascending)

**Index 4: bookings**
- Collection: `bookings`
- Fields: `userId` (Ascending) + `date` (Ascending)

## Step 2: Local Development Setup

### 2.1 Install Dependencies
```bash
cd /home/lakmal/ParkConnect
npm install
```

### 2.2 Firebase Configuration
Your Firebase config is already in the code at `src/lib/firebase.ts`. 
**⚠️ For production, move these to environment variables!**

### 2.3 Start Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Step 3: Create First Admin User

### 3.1 Initial Login Attempt
1. Open the app in browser
2. Click "Sign in with Google"
3. Sign in with your Gmail account
4. You'll see an "Access Denied" message (expected)

### 3.2 Add User to Firestore
1. Go to Firebase Console → Firestore Database
2. Click "Start collection" (if first time) or click on existing `users` collection
3. Add a document:
   ```
   Document ID: [Auto-ID]
   
   Fields:
   - email: "your-gmail@gmail.com" (string)
   - role: "admin" (string)
   - createdAt: [current timestamp]
   ```
4. Click "Save"

### 3.3 Re-login
1. Go back to the app
2. Click "Sign in with Google" again
3. You should now see the admin dashboard!

## Step 4: Set Up Initial Data

### 4.1 Create Owner Users
1. Go to Admin Dashboard → Users tab
2. Future feature: Add user UI (currently need to add manually in Firestore)
3. Add users with role "owner" in Firestore console

### 4.2 Create Parking Slots
1. In Admin Dashboard → Parking Slots tab
2. Click "Add Slot" button
3. Fill in the form:
   - Slot Name: e.g., "Parking Slot #1"
   - Location: e.g., "Level 1, Spot A"
   - Description: e.g., "Covered parking"
   - Owner: Select from dropdown
4. Click "Create Slot"

### 4.3 Test Owner Flow
1. Sign out from admin account
2. Sign in with an owner account
3. You should see "Manage Availability" dashboard
4. Select a slot and click dates to toggle availability

### 4.4 Create Regular User
1. Add a user with role "user" in Firestore
2. Sign in with that account
3. You should see the booking interface

### 4.5 Test Booking Flow
1. As a regular user, select a parking slot
2. Click on a green (available) date
3. Click "Confirm Booking"
4. The date should turn red (booked)

## Step 5: Deploy to Firebase App Hosting

### 5.1 Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 5.2 Login to Firebase
```bash
firebase login
```

### 5.3 Initialize Firebase
```bash
firebase init hosting
```

Select:
- Use an existing project
- Choose your Firebase project
- Public directory: `out`
- Configure as single-page app: Yes
- Set up automatic builds with GitHub: No

### 5.4 Build for Production
```bash
npm run build
npm run export  # If using static export
```

### 5.5 Deploy
```bash
firebase deploy --only hosting
```

Your app will be live at: `https://your-project-id.web.app`

## Step 6: Production Considerations

### 6.1 Environment Variables
Move Firebase config to environment variables:

Create `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

Update `src/lib/firebase.ts` to use env variables:
```typescript
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};
```

### 6.2 Security Review
- ✅ Firestore security rules deployed
- ✅ Only whitelisted emails can access
- ✅ Role-based access control active
- ⚠️ Review authorized domains in Firebase Authentication

### 6.3 Performance
- ✅ Firestore indexes created
- ⚠️ Consider implementing pagination for large datasets
- ⚠️ Enable Firestore offline persistence if needed

## Step 7: User Management

### Adding New Users
Currently, users must be added manually through Firestore Console:

1. Go to Firestore Database
2. Navigate to `users` collection
3. Click "Add Document"
4. Fill in:
   - Document ID: Auto-ID
   - email: user's Gmail address
   - role: "admin" | "owner" | "user"
   - createdAt: Current timestamp

**Future Enhancement**: Add user management UI for admins to add/edit users through the app.

## Troubleshooting

### Problem: "Access Denied" after login
**Solution**: Make sure the user's email is added to the `users` collection in Firestore with the correct role.

### Problem: "Failed to load data"
**Solution**: 
1. Check Firestore security rules are deployed
2. Verify user has proper role in `users` collection
3. Check browser console for detailed errors

### Problem: Bookings fail
**Solution**:
1. Verify Firestore indexes are created and active
2. Check that slot is marked as available for the selected date
3. Ensure slot isn't already booked for that date

### Problem: Owner can't see their slots
**Solution**: 
1. Verify parking slot's `ownerId` matches the owner's Firebase Auth UID
2. Check that the user has role "owner" in Firestore

### Problem: Build fails
**Solution**:
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

## Testing Checklist

- [ ] Admin can login
- [ ] Admin can create parking slots
- [ ] Admin can delete parking slots
- [ ] Owner can login
- [ ] Owner can see their assigned slots
- [ ] Owner can set availability (toggle dates)
- [ ] Owner cannot change booked dates
- [ ] Regular user can login
- [ ] User can see available slots
- [ ] User can book available slots
- [ ] User cannot book unavailable slots
- [ ] User cannot double-book
- [ ] Non-whitelisted users are blocked
- [ ] Calendar colors work (green/red/gray)
- [ ] Mobile responsive design works
- [ ] PWA can be installed on mobile

## Support Resources

### Documentation
- [Firestore Setup Guide](./FIRESTORE_SETUP.md)
- [Implementation Summary](./IMPLEMENTATION_SUMMARY.md)
- [Blueprint](./blueprint.md)

### Firebase Documentation
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)

### Next.js Documentation
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)

## Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start production server (after build)

# Firebase
firebase login          # Login to Firebase
firebase deploy         # Deploy to Firebase Hosting
firebase serve          # Test locally with Firebase

# Debugging
npm run lint            # Run linter
npm run type-check      # Check TypeScript types
```

## Next Steps

After successful deployment:
1. Add more owner users and parking slots
2. Test the complete booking flow with multiple users
3. Monitor Firestore usage in Firebase Console
4. Set up billing alerts in GCP
5. Consider adding email notifications
6. Implement user management UI
7. Add booking history view
8. Add analytics tracking

---

**🎉 Congratulations!** Your ParkConnect application is now live and ready to use!

For any issues or questions, refer to the documentation in the `docs/` folder.
