# Pre-Deployment Checklist

Use this checklist before deploying ParkConnect to production.

## ☐ Firebase Configuration

### Authentication
- [ ] Google Authentication provider enabled in Firebase Console
- [ ] Authorized domains configured (your production domain)
- [ ] Test authentication with your Gmail account

### Firestore Database  
- [ ] Firestore Database created in production mode
- [ ] Region selected (closest to your users)
- [ ] Firestore security rules deployed
  ```bash
  firebase deploy --only firestore:rules
  ```
- [ ] Firestore indexes created
  ```bash
  firebase deploy --only firestore:indexes
  ```
- [ ] First admin user manually added to `users` collection

### App Hosting
- [ ] Firebase App Hosting configured
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate provisioned

## ☐ Code Configuration

### Environment Variables
- [ ] Move Firebase config to environment variables (recommended for production)
- [ ] Create `.env.local` file with:
  ```
  NEXT_PUBLIC_FIREBASE_API_KEY=
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
  NEXT_PUBLIC_FIREBASE_PROJECT_ID=
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
  NEXT_PUBLIC_FIREBASE_APP_ID=
  ```
- [ ] Update `src/lib/firebase.ts` to use environment variables
- [ ] Add `.env.local` to `.gitignore` (should already be there)

### Build Verification
- [ ] Run `npm run build` successfully
- [ ] No TypeScript errors
- [ ] No linting errors
- [ ] Test build locally with `npm run start`

## ☐ Security Review

### Firestore Rules
- [ ] Rules only allow authenticated users
- [ ] Admin-only operations protected
- [ ] Owner can only modify their own slots
- [ ] Users can only create bookings for themselves
- [ ] Test rules with Firebase Emulator (optional)

### Authentication
- [ ] Only whitelisted emails can sign in
- [ ] No public signup possible
- [ ] Test with non-whitelisted email (should be rejected)

### Data Validation
- [ ] Booking validation prevents double-booking
- [ ] Availability checks work correctly
- [ ] Owner cannot change booked dates

## ☐ Database Setup

### Initial Data
- [ ] At least one admin user in `users` collection
- [ ] Test owner users added (optional)
- [ ] Test parking slots created (optional)

### Indexes
Verify all indexes are in "Building" or "Enabled" state:
- [ ] availabilities: slotId + date
- [ ] availabilities: date + status
- [ ] bookings: slotId + date
- [ ] bookings: userId + date

## ☐ PWA Configuration

### Manifest
- [ ] `public/manifest.json` has correct app name
- [ ] Theme colors match your branding
- [ ] Icons provided (192x192, 512x512)
- [ ] Start URL is correct

### Service Worker
- [ ] Service worker registered (Next.js handles this)
- [ ] Test offline functionality
- [ ] Test "Add to Home Screen" on mobile

## ☐ Testing

### Admin Role
- [ ] Login works
- [ ] Can view users list
- [ ] Can create parking slots
- [ ] Can assign owners to slots
- [ ] Can delete parking slots
- [ ] Cascade delete works (availability + bookings deleted)

### Owner Role
- [ ] Login works
- [ ] Can see assigned parking slots only
- [ ] Can toggle availability for dates
- [ ] Can set availability up to 2 weeks ahead
- [ ] Cannot change dates that are booked
- [ ] Changes persist after refresh

### Regular User Role
- [ ] Login works
- [ ] Can see all parking slots
- [ ] Calendar shows correct availability
- [ ] Can select and book available slots
- [ ] Cannot book unavailable slots
- [ ] Cannot double-book
- [ ] Booking appears in calendar immediately

### Non-Whitelisted User
- [ ] Login attempt shows "Access Denied" message
- [ ] User is signed out automatically
- [ ] Cannot access any app features

### Mobile Testing
- [ ] Responsive design works on mobile
- [ ] Touch interactions work smoothly
- [ ] Calendar is usable on small screens
- [ ] Forms are mobile-friendly
- [ ] PWA can be installed
- [ ] App works in landscape mode

## ☐ Performance

### Firestore
- [ ] Queries use proper indexes (check console for index warnings)
- [ ] Consider adding pagination for large datasets
- [ ] Monitor read/write operations in Firebase Console

### Frontend
- [ ] Images optimized
- [ ] Bundle size reasonable (check with `npm run build`)
- [ ] Loading states implemented
- [ ] Error boundaries in place

## ☐ Monitoring Setup

### Firebase Console
- [ ] Check Firestore usage dashboard
- [ ] Set up billing alerts
- [ ] Monitor authentication metrics
- [ ] Review error logs

### Analytics (Optional)
- [ ] Google Analytics configured
- [ ] Track key user actions
- [ ] Monitor conversion rates

## ☐ Documentation

- [ ] README.md updated with project specifics
- [ ] Environment variables documented
- [ ] Deployment process documented
- [ ] Firestore structure documented

## ☐ Backup Plan

- [ ] Export Firestore data (optional, for peace of mind)
  ```bash
  gcloud firestore export gs://[BUCKET_NAME]
  ```
- [ ] Document rollback procedure
- [ ] Have admin user credentials saved securely

## ☐ Deployment

### Build
```bash
# Build the production version
npm run build

# Test the build locally
npm run start
```

### Deploy to Firebase
```bash
# Deploy everything
firebase deploy

# Or deploy individually:
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only hosting
```

### Post-Deployment Verification
- [ ] Visit production URL
- [ ] Test admin login
- [ ] Create a test parking slot
- [ ] Test owner availability setting
- [ ] Test user booking flow
- [ ] Test on mobile device
- [ ] Install PWA and test

## ☐ Post-Deployment

### Monitoring (First 24 Hours)
- [ ] Monitor Firebase Console for errors
- [ ] Check Firestore read/write counts
- [ ] Monitor authentication success rate
- [ ] Check for any console errors

### User Communication
- [ ] Send login instructions to users
- [ ] Provide support contact information
- [ ] Share user guide (if created)

### Maintenance
- [ ] Schedule regular backups
- [ ] Monitor Firebase usage and costs
- [ ] Plan for feature updates
- [ ] Set up error alerting

## 🚨 Common Issues & Solutions

### Issue: Build fails
**Solution**: 
```bash
rm -rf .next node_modules
npm install
npm run build
```

### Issue: Firestore indexes not ready
**Solution**: Wait 5-10 minutes for indexes to build, then test again

### Issue: Users can't login
**Solution**: 
1. Verify user exists in `users` collection
2. Check email matches exactly (case-sensitive)
3. Verify role is set correctly

### Issue: Bookings fail
**Solution**:
1. Check Firestore indexes are enabled
2. Verify security rules are deployed
3. Check browser console for detailed errors

### Issue: PWA won't install
**Solution**:
1. Verify HTTPS is enabled (required for PWA)
2. Check manifest.json is accessible
3. Test on different browsers

---

## ✅ Final Sign-Off

Before going live:

- [ ] All checklist items completed
- [ ] Testing completed successfully  
- [ ] Documentation up to date
- [ ] Backup plan in place
- [ ] Team trained on system usage
- [ ] Support process established

**Deployment Date**: _______________

**Deployed By**: _______________

**Production URL**: _______________

---

**Ready to deploy?** Follow the deployment steps in [QUICK_START.md](./QUICK_START.md)

**Need help?** Review [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) for detailed technical information.
