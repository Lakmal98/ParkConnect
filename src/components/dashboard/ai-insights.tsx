'use client';
import { useState, useTransition } from 'react';
import type { ParkingSlot, Availability, Booking } from '@/lib/types';
import { getOwnerAvailabilityInsights } from '@/ai/flows/owner-availability-insights-flow';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loading } from '@/components/ui/loading';
import { Sparkles, Lightbulb } from 'lucide-react';
import { format } from 'date-fns';

interface AiInsightsProps {
  slot: ParkingSlot;
  availabilities: Availability[];
  bookings: Booking[];
}

export function AiInsights({ slot, availabilities, bookings }: AiInsightsProps) {
  const [isPending, startTransition] = useTransition();
  const [insights, setInsights] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[] | null>(null);

  const handleGetInsights = () => {
    startTransition(async () => {
      const input = {
        parkingSlotDetails: {
          id: slot.id,
          location: slot.location,
          description: slot.description,
        },
        currentAvailability: availabilities.map(a => ({
          date: a.date,
          isAvailable: a.status === 'available',
        })),
        historicalBookings: bookings.map(b => ({
          date: b.date,
          status: 'booked' as const,
          userId: b.userId,
        })),
      };

      try {
        const result = await getOwnerAvailabilityInsights(input);
        setInsights(result.insights);
        setSuggestions(result.suggestions);
      } catch (error) {
        console.error("Failed to get AI insights:", error);
        setInsights("Could not generate insights at this time. Please try again later.");
        setSuggestions(null);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-primary" />
          AI Availability Insights
        </CardTitle>
        <CardDescription>
          Get AI-powered suggestions to optimize your parking slot's availability based on booking trends.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {insights || suggestions ? (
          <div className="space-y-4">
            {insights && (
                <div>
                  <h4 className="font-semibold mb-2">Insights</h4>
                  <p className="text-sm text-muted-foreground">{insights}</p>
                </div>
            )}
            {suggestions && suggestions.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Suggestions</h4>
                <ul className="space-y-2">
                  {suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Lightbulb className="h-4 w-4 mt-0.5 text-yellow-500 flex-shrink-0" />
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Button onClick={handleGetInsights} disabled={isPending} className="w-full mt-4">
              {isPending ? <Loading /> : 'Regenerate Insights'}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-4 border-2 border-dashed rounded-lg">
            <Sparkles className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground mb-4">
              Click the button to analyze booking patterns and get smart suggestions for maximizing your earnings.
            </p>
            <Button onClick={handleGetInsights} disabled={isPending}>
              {isPending ? <Loading /> : 'Get Insights'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
