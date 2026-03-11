'use client';

import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Car, ParkingCircle } from 'lucide-react';

export function LoginPage() {
  const { signInWithGoogle, loading } = useAuth();

  const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path>
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.012 36.49 44 30.638 44 24c0-1.341-.138-2.65-.389-3.917z"></path>
    </svg>
  );

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background p-4">
      <Image
        src="https://picsum.photos/seed/loginbg/1200/800"
        alt="Abstract background"
        fill
        className="object-cover opacity-20"
        data-ai-hint="abstract purple"
        priority
      />
      <div className="relative z-10 w-full max-w-md">
        <div className="rounded-lg border bg-card/80 text-card-foreground shadow-xl backdrop-blur-sm">
          <div className="flex flex-col items-center space-y-4 p-8 text-center">
            <div className="flex items-center gap-3 text-primary">
              <ParkingCircle className="h-12 w-12" />
              <h1 className="font-headline text-4xl font-bold">
                ParkConnect
              </h1>
            </div>
            <p className="text-muted-foreground">
              Manage and book parking slots seamlessly.
            </p>
          </div>
          <div className="p-8 pt-0">
            <Button
              onClick={signInWithGoogle}
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground"></div>
              ) : (
                <>
                  <GoogleIcon />
                  Sign in with Google
                </>
              )}
            </Button>
            <p className="mt-4 px-8 text-center text-xs text-muted-foreground">
              By clicking continue, you agree to our terms of service. Access is restricted to pre-approved users.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
