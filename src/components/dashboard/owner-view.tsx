'use client';
import { useEffect, useState } from 'react';
import type { User, ParkingSlot, Availability, Booking } from '@/lib/types';
import { getOwnerParkingSlots, getAvailabilitiesForSlot, getBookingsForSlot } from '@/lib/data';
import { addDays, startOfMonth, endOfMonth, format } from 'date-fns';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loading } from '@/components/ui/loading';
import { AvailabilityCalendar } from './availability-calendar';
import { AiInsights } from './ai-insights';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface OwnerViewProps {
  user: User;
}

export default function OwnerView({ user }: OwnerViewProps) {
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSlots() {
      setLoading(true);
      const fetchedSlots = await getOwnerParkingSlots(user.uid);
      setSlots(fetchedSlots);
      if (fetchedSlots.length > 0) {
        setSelectedSlot(fetchedSlots[0]);
      }
      setLoading(false);
    }
    fetchSlots();
  }, [user.uid]);

  useEffect(() => {
    if (selectedSlot) {
      async function fetchSlotData() {
        setLoading(true);
        const from = startOfMonth(new Date());
        const to = endOfMonth(addDays(new Date(), 14));
        const [fetchedAvailabilities, fetchedBookings] = await Promise.all([
          getAvailabilitiesForSlot(selectedSlot!.id, from, to),
          getBookingsForSlot(selectedSlot!.id, from, to),
        ]);
        setAvailabilities(fetchedAvailabilities);
        setBookings(fetchedBookings);
        setLoading(false);
      }
      fetchSlotData();
    }
  }, [selectedSlot]);

  const handleDateToggle = (date: Date) => {
    if (!selectedSlot) return;

    const dateString = format(date, 'yyyy-MM-dd');
    const existingAvailability = availabilities.find(a => a.date === dateString);

    // This is where you would call a server action to update Firestore
    console.log(`Toggling availability for ${selectedSlot.name} on ${dateString}`);

    if (existingAvailability) {
      setAvailabilities(availabilities.map(a => 
        a.date === dateString ? { ...a, status: a.status === 'available' ? 'unavailable' : 'available' } : a
      ));
    } else {
      setAvailabilities([...availabilities, { 
        id: `${selectedSlot.id}_${dateString}`, 
        slotId: selectedSlot.id,
        date: dateString,
        status: 'available'
      }]);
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
