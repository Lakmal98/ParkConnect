# ParkConnect - Shared Parking Management System

A modern, mobile-first PWA for managing shared parking slots with role-based access control.

## 🚀 Features

- **Role-Based Access Control**: Three user roles (Admin, Owner, User) with specific permissions
- **Google Authentication**: Secure login with whitelisted Gmail accounts only
- **Parking Slot Management**: Admins can create and manage up to 10 parking slots
- **Availability Control**: Owners can mark slots as available/unavailable up to 2 weeks ahead
- **Smart Booking System**: Users can book available slots with conflict prevention
- **Calendar Visualization**: Color-coded calendar (Green=Available, Red=Booked, Gray=Unavailable)
- **Mobile-First Design**: Responsive UI optimized for mobile devices
- **PWA Support**: Installable on mobile devices with offline capabilities
- **Real-time Sync**: All changes instantly synced via Firebase Firestore

## 📋 Requirements Met

✅ Google login with user role management (admin, owner, regular user)  
✅ Add parking slots with owner assignment  
✅ Owner availability management (today to 2 weeks ahead)  
✅ Availability requirement for booking  
✅ User booking system  
✅ Calendar visualization with color coding  
✅ Slot-specific availability display  
✅ Mobile-first PWA design  
✅ Firebase Firestore database  
✅ Firebase App Hosting deployment  
✅ Whitelist-only access (no public signup)

## 🏗️ Tech Stack

- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS
- **Backend**: Firebase Firestore
- **Authentication**: Firebase Auth (Google OAuth)
- **Hosting**: Firebase App Hosting
- **UI Components**: shadcn/ui
- **Date Handling**: date-fns
- **Form Management**: react-hook-form + zod

## 📦 Project Structure

```
ParkConnect/
├── docs/
│   ├── QUICK_START.md          # Setup and deployment guide
│   ├── FIRESTORE_SETUP.md      # Database structure and rules
│   ├── IMPLEMENTATION_SUMMARY.md # Complete implementation details
│   └── blueprint.md            # Original project blueprint
├── src/
│   ├── app/                    # Next.js app router pages
│   ├── components/
│   │   ├── dashboard/          # Role-specific dashboards
│   │   ├── auth/              # Authentication components
│   │   ├── layout/            # Layout components
│   │   ├── providers/         # React context providers
│   │   └── ui/                # Reusable UI components
│   ├── hooks/                 # Custom React hooks
│   └── lib/
│       ├── firebase.ts        # Firebase configuration
│       ├── data.ts            # Firestore data access layer
│       ├── types.ts           # TypeScript type definitions
│       └── utils.ts           # Utility functions
├── public/
│   └── manifest.json          # PWA manifest
├── firestore.rules            # Firestore security rules
├── firestore.indexes.json     # Firestore indexes configuration
└── apphosting.yaml           # Firebase App Hosting config
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- Firebase project with Firestore enabled
- Gmail account for admin access

### Installation

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd ParkConnect
   npm install
   ```

2. **Firebase Setup**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Google Authentication
   - Create Firestore Database
   - Update Firebase config in `src/lib/firebase.ts` (or use environment variables)

3. **Deploy Security Rules and Indexes**
   ```bash
   firebase deploy --only firestore:rules
   firebase deploy --only firestore:indexes
   ```

4. **Add First Admin User**
   - In Firestore Console, create a document in the `users` collection:
     ```json
     {
       "email": "your-email@gmail.com",
       "role": "admin",
       "createdAt": [current timestamp]
     }
     ```

5. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

6. **Build for Production**
   ```bash
   npm run build
   ```

For detailed setup instructions, see [docs/QUICK_START.md](docs/QUICK_START.md)

## 👥 User Roles

### Admin
- Create and manage parking slots
- Assign owners to slots
- View all users (read-only in current version)
- Delete slots and associated data

### Owner
- View assigned parking slots
- Set availability for own slots (up to 2 weeks ahead)
- View bookings for own slots
- Cannot modify dates that are already booked

### Regular User
- View all available parking slots
- Book available slots
- View slot availability in calendar
- Cannot book unavailable or already booked slots

## 🗄️ Database Structure

### Collections

- **users**: Whitelisted users with roles
- **parkingSlots**: Parking slot information
- **availabilities**: Owner-set availability by date
- **bookings**: User reservations

For complete database schema, see [docs/FIRESTORE_SETUP.md](docs/FIRESTORE_SETUP.md)

## 🔒 Security

- Firestore security rules enforce role-based access
- Only whitelisted emails can authenticate
- No public signup - admin must add users
- Client-side and server-side validation
- All operations logged with timestamps

## 📱 PWA Features

- Installable on mobile devices
- Offline data access (Firestore cache)
- Responsive design for all screen sizes
- Touch-optimized UI elements
- App-like experience on mobile

## 🧪 Testing

```bash
# Run linter
npm run lint

# Type check
npm run type-check

# Build (validates all code)
npm run build
```

## 📚 Documentation

- [Quick Start Guide](docs/QUICK_START.md) - Setup and deployment
- [Firestore Setup](docs/FIRESTORE_SETUP.md) - Database structure and rules
- [Implementation Details](docs/IMPLEMENTATION_SUMMARY.md) - Complete technical documentation

## 🐛 Known Limitations

- User role editing requires manual Firestore update
- Slot editing requires manual Firestore update
- No booking history view (functions exist, UI needed)
- No booking cancellation UI (functions exist, UI needed)
- Calendar limited to current month view

## 🔮 Future Enhancements

- [ ] User management UI for admins
- [ ] Slot editing UI
- [ ] Booking history and management
- [ ] Email notifications
- [ ] Push notifications for availability changes
- [ ] Analytics dashboard
- [ ] Time-slot based booking (hourly)
- [ ] Recurring availability patterns

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

[Add your license here]

## 👨‍💻 Author

Lakmal - ParkConnect Development

## 🙏 Acknowledgments

- Built with Next.js and Firebase
- UI components from shadcn/ui
- Icons from Lucide React

---

**Need help?** Check the [Quick Start Guide](docs/QUICK_START.md) or [Troubleshooting section](docs/QUICK_START.md#troubleshooting)
