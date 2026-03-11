'use client';
import { useEffect, useState } from 'react';
import type { User, ParkingSlot, Availability, Booking } from '@/lib/types';
import { getParkingSlots, getAvailabilitiesForMonth, getBookingsForMonth, createBooking } from '@/lib/data';
import { startOfMonth, format, isAfter, isToday } from 'date-fns';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loading } from '@/components/ui/loading';
import { AvailabilityCalendar } from './availability-calendar';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface UserViewProps {
  user: User;
}

export default function UserView({ user }: Readonly<UserViewProps>) {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isBooking, setIsBooking] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const from = startOfMonth(new Date());
        const [fetchedSlots, fetchedAvailabilities, fetchedBookings] = await Promise.all([
          getParkingSlots(),
          getAvailabilitiesForMonth(from.getFullYear(), from.getMonth()),
          getBookingsForMonth(from.getFullYear(), from.getMonth()),
        ]);
        setSlots(fetchedSlots);
        setAvailabilities(fetchedAvailabilities);
        setBookings(fetchedBookings);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load data. Please try again.",
        });
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [toast]);

  const handleBookSlot = async () => {
    if (!selectedSlot || !selectedDate) return;
    
    setIsBooking(true);
    try {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      await createBooking(selectedSlot.id, user.uid, user.email || '', dateString);
      
      // Update local state
      setBookings([...bookings, {
        id: `booking-${Date.now()}`,
        slotId: selectedSlot.id,
        userId: user.uid,
        userEmail: user.email || '',
        date: dateString
      }]);

      toast({
        title: 'Booking Successful!',
        description: `You have booked ${selectedSlot.name} for ${format(selectedDate, 'PPP')}.`,
      });
      
      setSelectedDate(undefined);
    } catch (error: any) {
      console.error('Error booking slot:', error);
      toast({
        variant: "destructive",
        title: "Booking Failed",
        description: error.message || "Failed to book the slot. Please try again.",
      });
    } finally {
      setIsBooking(false);
    }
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
                    <Button onClick={handleBookSlot} disabled={isBooking}>
                      {isBooking ? 'Booking...' : 'Confirm Booking'}
                    </Button>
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
            {slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No parking slots available.</p>
            ) : (
              slots.map(slot => (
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
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
