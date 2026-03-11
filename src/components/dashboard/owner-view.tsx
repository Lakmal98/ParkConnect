'use client';
import { useEffect, useState } from 'react';
import type { User, ParkingSlot, Availability, Booking } from '@/lib/types';
import { getOwnerParkingSlots, getAvailabilitiesForSlot, getBookingsForSlot, toggleAvailability } from '@/lib/data';
import { addDays, startOfMonth, endOfMonth, format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loading } from '@/components/ui/loading';
import { AvailabilityCalendar } from './availability-calendar';
import { AiInsights } from './ai-insights';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from '@/hooks/use-toast';

interface OwnerViewProps {
  user: User;
}

export default function OwnerView({ user }: Readonly<OwnerViewProps>) {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    async function fetchSlots() {
      setLoading(true);
      try {
        const fetchedSlots = await getOwnerParkingSlots(user.uid);
        setSlots(fetchedSlots);
        if (fetchedSlots.length > 0) {
          setSelectedSlot(fetchedSlots[0]);
        }
      } catch (error) {
        console.error('Error fetching slots:', error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load parking slots.",
        });
      } finally {
        setLoading(false);
      }
    }
    fetchSlots();
  }, [user.uid, toast]);

  useEffect(() => {
    if (selectedSlot) {
      async function fetchSlotData() {
        setLoading(true);
        try {
          const from = startOfMonth(new Date());
          const to = endOfMonth(addDays(new Date(), 14));
          const [fetchedAvailabilities, fetchedBookings] = await Promise.all([
            getAvailabilitiesForSlot(selectedSlot!.id, from, to),
            getBookingsForSlot(selectedSlot!.id, from, to),
          ]);
          setAvailabilities(fetchedAvailabilities);
          setBookings(fetchedBookings);
        } catch (error) {
          console.error('Error fetching slot data:', error);
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to load slot data.",
          });
        } finally {
          setLoading(false);
        }
      }
      fetchSlotData();
    }
  }, [selectedSlot, toast]);

  const handleDateToggle = async (date: Date) => {
    if (!selectedSlot) return;

    const dateString = format(date, 'yyyy-MM-dd');
    
    // Check if date is already booked
    const isBooked = bookings.some(b => b.date === dateString);
    if (isBooked) {
      toast({
        variant: "destructive",
        title: "Cannot Change",
        description: "This date is already booked by a user.",
      });
      return;
    }

    try {
      const newStatus = await toggleAvailability(selectedSlot.id, dateString);
      
      // Update local state
      const existingAvailability = availabilities.find(a => a.date === dateString);
      if (existingAvailability) {
        setAvailabilities(availabilities.map(a => 
          a.date === dateString ? { ...a, status: newStatus } : a
        ));
      } else {
        setAvailabilities([...availabilities, { 
          id: `${selectedSlot.id}_${dateString}`, 
          slotId: selectedSlot.id,
          date: dateString,
          status: newStatus
        }]);
      }

      toast({
        title: "Availability Updated",
        description: `${selectedSlot.name} is now ${newStatus === 'available' ? 'available' : 'unavailable'} on ${format(date, 'PPP')}.`,
      });
    } catch (error) {
      console.error('Error toggling availability:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update availability. Please try again.",
      });
    }
  };

  if (loading && slots.length === 0) {
    return <div className="flex justify-center items-center h-full"><Loading className="w-8 h-8"/></div>;
  }

  if (slots.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Parking Slots</CardTitle>
          <CardDescription>You do not have any parking slots assigned to you. Contact an administrator if this is a mistake.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <div className="lg:col-span-2 grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Manage Availability</CardTitle>
            <CardDescription>Select a slot and click dates to toggle availability for the next 2 weeks.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <Select onValueChange={(slotId) => setSelectedSlot(slots.find(s => s.id === slotId) || null)} defaultValue={selectedSlot?.id}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a parking slot" />
                </SelectTrigger>
                <SelectContent>
                  {slots.map(slot => (
                    <SelectItem key={slot.id} value={slot.id}>{slot.name} - {slot.location}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {loading && <div className="flex justify-center p-8"><Loading /></div>}

              {!loading && selectedSlot && (
                <AvailabilityCalendar
                  mode="management"
                  slot={selectedSlot}
                  availabilities={availabilities}
                  bookings={bookings}
                  onDateClick={handleDateToggle}
                />
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-1">
        {selectedSlot && (
          <AiInsights 
            slot={selectedSlot}
            availabilities={availabilities}
            bookings={bookings}
          />
        )}
      </div>
    </div>
  );
}
