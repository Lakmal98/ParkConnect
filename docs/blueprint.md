# **App Name**: ParkConnect

## Core Features:

- User Authentication & Role Management: Allow Google login, enforcing pre-approved user access (no signup). Assign and manage roles: Admin, Owner, and Regular User, each with appropriate permissions for application sections and data access. Includes Admin tools for managing user approvals and roles.
- Parking Slot Configuration: Admins or Owners can add new parking slots, assign an owner to each, and manage core slot details such as location and description. A maximum of 10 slots can be managed as per the user requirement.
- Owner Availability Management: Owners can view a calendar interface to mark their parking slots as available or unavailable for today, tomorrow, or up to two weeks in advance. This status can be changed anytime, with only 'available' slots being bookable.
- User Booking & Availability Display: Regular users can view an availability calendar that visually displays the status of all available parking slots (green for available, red for booked, grey for owner-unavailable). Users can select and book available slots, receiving confirmation upon successful booking.
- Slot Availability Insights: An AI tool that provides owners with natural language insights and suggestions regarding optimal availability for their parking slots, based on observed booking patterns and demand.
- Mobile-First PWA Functionality: The application will be built as a Progressive Web Application (PWA), ensuring it is mobile-first, installable on devices, and offers a smooth, app-like user experience with features like offline support and fast loading times.

## Style Guidelines:

- Primary color: A deep, professional violet (#603B94) to evoke organization and reliability.
- Background color: A very light, calming lavender-grey (#E5DDEC) to provide a clean and understated canvas.
- Accent color: A clean, slightly desaturated blue (#618BD9) to highlight key actions and interactive elements, providing a pleasant contrast.
- Body and headline font: 'Inter' (sans-serif) for its modern, objective, and highly readable qualities, suitable for a functional application.
- Use a clear, concise icon set for actions (e.g., 'add', 'edit', 'book') and navigation, favoring minimalist line icons for a clean aesthetic. Visual cues in the calendar will use intuitive color-coding (green/red/grey).
- A mobile-first responsive layout with card-based display for parking slots. Calendar views will be intuitive and easy to navigate on touch devices. Core navigation will be prominent and accessible, fitting PWA best practices.
- Subtle and functional animations, such as smooth transitions for calendar day selection or booking confirmations, to enhance user feedback without hindering performance on mobile devices.