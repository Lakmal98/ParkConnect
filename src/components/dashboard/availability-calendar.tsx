'use client';
import { useState } from 'react';
import { Calendar } from '@/components/ui/calendar';
import { format, isBefore, startOfToday } from 'date-fns';
import type { ParkingSlot, Availability, Booking } from '@/lib/types';

type CalendarMode = 'booking' | 'management';

interface AvailabilityCalendarProps {
  mode: CalendarMode;
  slots?: ParkingSlot[];
  slot?: ParkingSlot;
  selectedSlot?: ParkingSlot | null;
  availabilities: Availability[];
  bookings: Booking[];
  onDateClick?: (date: Date) => void;
  selectedDate?: Date;
}

export function AvailabilityCalendar({
  mode,
  slots = [],
  slot,
  selectedSlot,
  availabilities,
  bookings,
  onDateClick,
  selectedDate,
}: AvailabilityCalendarProps) {
  const [month, setMonth] = useState(new Date());

  const today = startOfToday();
  const disabledDays = { before: mode === 'management' ? today : undefined };
  
  const getModifiers = () => {
    let bookedDates: Date[] = [];
    let availableDates: Date[] = [];
    let unavailableDates: Date[] = [];

    const relevantSlotId = mode === 'management' ? slot?.id : selectedSlot?.id;

    if (relevantSlotId) {
      const slotBookings = bookings.filter(b => b.slotId === relevantSlotId);
      bookedDates = slotBookings.map(b => new Date(b.date + 'T12:00:00'));

      const slotAvailabilities = availabilities.filter(a => a.slotId === relevantSlotId);
      
      slotAvailabilities.forEach(a => {
        const date = new Date(a.date + 'T12:00:00');
        if (a.status === 'available') {
          if (!bookedDates.some(bd => bd.getTime() === date.getTime())) {
            availableDates.push(date);
          }
        } else {
          unavailableDates.push(date);
        }
      });
    } else if (mode === 'booking' && !selectedSlot) {
      // Aggregate view for booking mode
      const allDates = new Set<string>();
      availabilities.forEach(a => allDates.add(a.date));
      
      for (const dateStr of allDates) {
        const date = new Date(dateStr + 'T12:00:00');
        const slotsAvailableOnDate = slots.filter(s => {
          const isOwnerAvailable = availabilities.some(a => a.slotId === s.id && a.date === dateStr && a.status === 'available');
          const isBooked = bookings.some(b => b.slotId === s.id && b.date === dateStr);
          return isOwnerAvailable && !isBooked;
        });

        if (slotsAvailableOnDate.length > 0) {
          availableDates.push(date);
        } else {
            // If not available, check if it's because it's booked or just unavailable
            const isAnyBooked = slots.some(s => bookings.some(b => b.slotId === s.id && b.date === dateStr));
            if(isAnyBooked) {
                bookedDates.push(date);
            } else {
                unavailableDates.push(date);
            }
        }
      }
    }

    return {
      booked: bookedDates,
      available: availableDates,
      unavailable: unavailableDates,
      selected: selectedDate,
    };
  };

  const modifiers = getModifiers();

  return (
    <>
      <Calendar
        mode="single"
        selected={selectedDate}
        onSelect={onDateClick}
        month={month}
        onMonthChange={setMonth}
        modifiers={modifiers}
        modifiersClassNames={{
          booked: 'bg-destructive/80 text-destructive-foreground',
          available: 'bg-green-500/80 text-white',
          unavailable: 'bg-muted text-muted-foreground line-through',
          selected: 'border-2 border-primary ring-2 ring-primary',
        }}
        disabled={mode === 'management' ? (date) => isBefore(date, today) || isBefore(date, addDays(today, 14)) === false : undefined}
        className="rounded-md border"
      />
      <div className="flex items-center space-x-4 text-sm mt-4 p-2 rounded-md bg-muted/50">
        <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-full bg-green-500/80" /> Available</div>
        <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-full bg-destructive/80" /> Booked</div>
        <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-full bg-muted" /> Unavailable</div>
      </div>
    </>
  );
}
