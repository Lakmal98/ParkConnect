'use client';

import { useState } from 'react';
import type { User } from '@/lib/types';
import AppLayout from '@/components/layout/app-layout';
import AdminView from '@/components/dashboard/admin-view';
import OwnerView from '@/components/dashboard/owner-view';
import UserView from '@/components/dashboard/user-view';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CalendarCheck, Users, Car } from 'lucide-react';

interface DashboardPageProps {
  user: User;
}

export function DashboardPage({ user }: Readonly<DashboardPageProps>) {
  const [activeTab, setActiveTab] = useState('bookings');

  // Everyone sees the booking calendar as default
  // Admin sees: Bookings, Users Management, Parking Slots Management
  // Owner sees: Bookings, My Slots Management
  // User sees: Bookings only

  const renderTabbedInterface = () => {
    if (user.role === 'admin') {
      return (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="bookings">
              <CalendarCheck className="h-4 w-4 mr-2" />
              Book Slots
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="slots">
              <Car className="h-4 w-4 mr-2" />
              Parking Slots
            </TabsTrigger>
          </TabsList>
          <TabsContent value="bookings" className="mt-6">
            <UserView user={user} />
          </TabsContent>
          <TabsContent value="users" className="mt-6">
            <AdminView user={user} view="users" />
          </TabsContent>
          <TabsContent value="slots" className="mt-6">
            <AdminView user={user} view="slots" />
          </TabsContent>
        </Tabs>
      );
    }

    if (user.role === 'owner') {
      return (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="bookings">
              <CalendarCheck className="h-4 w-4 mr-2" />
              Book Slots
            </TabsTrigger>
            <TabsTrigger value="myslots">
              <Car className="h-4 w-4 mr-2" />
              My Slots
            </TabsTrigger>
          </TabsList>
          <TabsContent value="bookings" className="mt-6">
            <UserView user={user} />
          </TabsContent>
          <TabsContent value="myslots" className="mt-6">
            <OwnerView user={user} />
          </TabsContent>
        </Tabs>
      );
    }

    // Regular user - just show booking view
    return <UserView user={user} />;
  };

  return (
    <AppLayout user={user}>
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        {renderTabbedInterface()}
      </div>
    </AppLayout>
  );
}
