import Link from "next/link";
import {
  ParkingCircle,
  LayoutDashboard,
  Users,
  Car,
  CalendarCheck,
  Sparkles,
  Settings,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { User } from "@/lib/types";

interface SidebarNavProps {
  user: User;
  isMobile?: boolean;
}

const navItems = {
  all: [
    { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  ],
  user: [
    { href: "/bookings", icon: CalendarCheck, label: "My Bookings" },
  ],
  owner: [
    { href: "/my-slots", icon: Car, label: "My Slots" },
    { href: "/insights", icon: Sparkles, label: "Insights" },
  ],
  admin: [
    { href: "/users", icon: Users, label: "Users" },
    { href: "/all-slots", icon: Car, label: "All Slots" },
  ],
  bottom: [
    { href: "/settings", icon: Settings, label: "Settings" }
  ]
};

export function SidebarNav({ user, isMobile = false }: SidebarNavProps) {
  const roleNavs = {
    admin: [...navItems.all, ...navItems.admin],
    owner: [...navItems.all, ...navItems.owner],
    user: [...navItems.all, ...navItems.user],
  };

  const currentNavItems = roleNavs[user.role] || navItems.all;

  const NavContent = () => (
    <>
    <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
        <Link
          href="#"
          className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
        >
          <ParkingCircle className="h-5 w-5 transition-all group-hover:scale-110" />
          <span className="sr-only">ParkConnect</span>
        </Link>
        {currentNavItems.map((item) => (
          <Tooltip key={item.label}>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
              >
                <item.icon className="h-5 w-5" />
                <span className="sr-only">{item.label}</span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        ))}
      </nav>
      <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href="/settings"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
            >
              <Settings className="h-5 w-5" />
              <span className="sr-only">Settings</span>
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Settings</TooltipContent>
        </Tooltip>
      </nav>
      </>
  );

  const MobileNavContent = () => (
     <div className="flex h-full max-h-screen flex-col gap-2">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <ParkingCircle className="h-6 w-6 text-primary" />
          <span className="">ParkConnect</span>
        </Link>
      </div>
      <div className="flex-1">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
          {currentNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
     </div>
  )

  if (isMobile) {
    return <MobileNavContent />;
  }

  return (
    <TooltipProvider>
      <NavContent />
    </TooltipProvider>
  );
}
