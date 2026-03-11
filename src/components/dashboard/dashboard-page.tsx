'use client';

import type { User } from '@/lib/types';
import AppLayout from '@/components/layout/app-layout';
import AdminView from '@/components/dashboard/admin-view';
import OwnerView from '@/components/dashboard/owner-view';
import UserView from '@/components/dashboard/user-view';
import { Loading } from '@/components/ui/loading';

interface DashboardPageProps {
  user: User;
}

export function DashboardPage({ user }: DashboardPageProps) {
  const renderContent = () => {
    switch (user.role) {
      case 'admin':
        return <AdminView user={user} />;
      case 'owner':
        return <OwnerView user={user} />;
      case 'user':
        return <UserView user={user} />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-muted-foreground">Invalid user role.</p>
          </div>
        );
    }
  };

  return (
    <AppLayout user={user}>
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </div>
    </AppLayout>
  );
}
