'use client';
import { useEffect, useState } from 'react';
import type { User, ParkingSlot, Availability, Booking } from '@/lib/types';
import { getParkingSlots, getAvailabilitiesForMonth, getBookingsForMonth } from '@/lib/data';
import { addDays, startOfMonth, endOfMonth, format, isAfter, isToday } from 'date-fns';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loading } from '@/components/ui/loading';
import { AvailabilityCalendar } from './availability-calendar';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface UserViewProps {
  user: User;
}

export default function UserView({ user }: UserViewProps) {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const from = startOfMonth(new Date());
      const to = endOfMonth(addDays(new Date(), 14));
      const [fetchedSlots, fetchedAvailabilities, fetchedBookings] = await Promise.all([
        getParkingSlots(),
        getAvailabilitiesForMonth(from.getFullYear(), from.getMonth()),
        getBookingsForMonth(from.getFullYear(), from.getMonth()),
      ]);
      setSlots(fetchedSlots);
      setAvailabilities(fetchedAvailabilities);
      setBookings(fetchedBookings);
      setLoading(false);
    }
    fetchData();
  }, []);

  const handleBookSlot = () => {
    if (!selectedSlot || !selectedDate) return;
    
    // Here you would call a server action to create a booking
    console.log(`Booking slot ${selectedSlot.id} for ${user.email} on ${format(selectedDate, 'yyyy-MM-dd')}`);

    toast({
      title: 'Booking Successful!',
      description: `You have booked ${selectedSlot.name} for ${format(selectedDate, 'PPP')}.`,
    });
    
    // Optimistically update UI
    setBookings([...bookings, {
      id: `new-booking-${Date.now()}`,
      slotId: selectedSlot.id,
      userId: user.uid,
      date: format(selectedDate, 'yyyy-MM-dd')
    }]);

    setSelectedDate(undefined);
  };
  
  const isDateBookable = (date: Date) => {
    if (!selectedSlot || !date || isAfter(new Date(), date) && !isToday(date)) return false;

    const dateString = format(date, 'yyyy-MM-dd');
    const isOwnerAvailable = availabilities.some(a => a.slotId === selectedSlot.id && a.date === dateString && a.status === 'available');
    const isAlreadyBooked = bookings.some(b => b.slotId === selectedSlot.id && b.date === dateString);
    
    return isOwnerAvailable && !isAlreadyBooked;
  }

  if (loading) {
    return <div className="flex justify-center items-center h-full"><Loading className="w-8 h-8"/></div>;
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Book a Parking Slot</CardTitle>
            <CardDescription>Select a slot to see its availability, then pick a date to book.</CardDescription>
          </CardHeader>
          <CardContent>
            <AvailabilityCalendar
              mode="booking"
              slots={slots}
              selectedSlot={selectedSlot}
              availabilities={availabilities}
              bookings={bookings}
              onDateClick={(date) => isDateBookable(date) ? setSelectedDate(date) : setSelectedDate(undefined)}
              selectedDate={selectedDate}
            />
          </CardContent>
          <CardFooter className="border-t px-6 py-4">
             {selectedSlot && selectedDate && isDateBookable(selectedDate) ? (
                 <div className="flex w-full justify-between items-center">
                    <p>Book <strong>{selectedSlot.name}</strong> for <strong>{format(selectedDate, 'PPP')}</strong>?</p>
                    <Button onClick={handleBookSlot}>Confirm Booking</Button>
                </div>
             ) : (
                <p className="text-sm text-muted-foreground">Select an available slot and date to make a booking.</p>
             )}
          </CardFooter>
        </Card>
      </div>

      <div className="lg:col-span-1 flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Available Slots</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {slots.map(slot => (
              <Button
                key={slot.id}
                variant={selectedSlot?.id === slot.id ? 'default' : 'outline'}
                className="w-full justify-start text-left h-auto py-2"
                onClick={() => {
                    setSelectedSlot(slot);
                    setSelectedDate(undefined);
                }}
              >
                <div className="flex flex-col">
                  <span className="font-semibold">{slot.name}</span>
                  <span className="text-sm">{slot.location}</span>
                </div>
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
