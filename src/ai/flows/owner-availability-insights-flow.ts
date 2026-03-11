'use server';
/**
 * @fileOverview Provides AI-generated insights and suggestions to parking slot owners
 *               regarding optimal availability times based on booking patterns and demand.
 *
 * - getOwnerAvailabilityInsights - A function that handles fetching availability insights.
 * - OwnerAvailabilityInsightsInput - The input type for the getOwnerAvailabilityInsights function.
 * - OwnerAvailabilityInsightsOutput - The return type for the getOwnerAvailabilityInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OwnerAvailabilityInsightsInputSchema = z.object({
  parkingSlotDetails: z
    .object({
      id: z.string().describe('The ID of the parking slot.'),
      location: z.string().describe('The physical location or address of the parking slot.'),
      description: z.string().optional().describe('A brief description of the parking slot.'),
    })
    .describe('Details of the parking slot for which insights are requested.'),
  currentAvailability: z
    .array(
      z.object({
        date: z.string().describe('Date in YYYY-MM-DD format.'),
        isAvailable: z.boolean().describe('Whether the slot is marked available for this date.'),
      })
    )
    .describe('Current marked availability for the parking slot, typically for the next two weeks.'),
  historicalBookings: z
    .array(
      z.object({
        date: z.string().describe('Date in YYYY-MM-DD format.'),
        status: z.enum(['booked', 'cancelled']).describe('Status of the booking.'),
        userId: z.string().describe('ID of the user who booked the slot.'),
        durationHours: z.number().optional().describe('Duration of the booking in hours.'),
      })
    )
    .describe('Historical booking data for the parking slot.'),
});
export type OwnerAvailabilityInsightsInput = z.infer<typeof OwnerAvailabilityInsightsInputSchema>;

const OwnerAvailabilityInsightsOutputSchema = z.object({
  insights: z.string().describe('Natural language insights derived from booking patterns and availability.'),
  suggestions: z
    .array(z.string())
    .describe('Actionable suggestions for optimal availability times to maximize utilization.'),
});
export type OwnerAvailabilityInsightsOutput = z.infer<typeof OwnerAvailabilityInsightsOutputSchema>;

export async function getOwnerAvailabilityInsights(
  input: OwnerAvailabilityInsightsInput
): Promise<OwnerAvailabilityInsightsOutput> {
  return ownerAvailabilityInsightsFlow(input);
}

const ownerAvailabilityInsightsPrompt = ai.definePrompt({
  name: 'ownerAvailabilityInsightsPrompt',
  input: {schema: OwnerAvailabilityInsightsInputSchema},
  output: {schema: OwnerAvailabilityInsightsOutputSchema},
  prompt: `You are an expert parking slot manager. Your goal is to analyze the provided parking slot data,
including its current availability and historical booking patterns, to provide actionable insights and suggestions
to the owner on how to optimize their slot's availability for maximum utilization and earnings.

**Parking Slot Details:**
ID: {{{parkingSlotDetails.id}}}
Location: {{{parkingSlotDetails.location}}}
{{#if parkingSlotDetails.description}}
Description: {{{parkingSlotDetails.description}}}
{{/if}}

**Current Availability (Next 2 Weeks):**
{{#each currentAvailability}}
- Date: {{{date}}}, Available: {{{isAvailable}}}
{{/each}}
{{#unless currentAvailability}}
No current availability data provided for the next two weeks.
{{/unless}}

**Historical Bookings:**
{{#each historicalBookings}}
- Date: {{{date}}}, Status: {{{status}}}, User: {{{userId}}}{{#if durationHours}}, Duration: {{{durationHours}}} hours{{/if}}
{{/each}}
{{#unless historicalBookings}}
No historical booking data provided.
{{/unless}}

Analyze the data to identify trends, popular booking times, days with low availability, and days with high demand.
Based on your analysis, provide:
1.  **Insights**: A concise summary of booking patterns, demand fluctuations, and any identified underutilization or missed opportunities.
2.  **Suggestions**: Specific, actionable recommendations on how the owner can adjust their availability schedule to increase bookings and revenue.
    Consider factors like popular days/times, potential gaps, and strategies for periods of low demand.

Ensure your output is structured as JSON matching the OwnerAvailabilityInsightsOutputSchema.`
});

const ownerAvailabilityInsightsFlow = ai.defineFlow(
  {
    name: 'ownerAvailabilityInsightsFlow',
    inputSchema: OwnerAvailabilityInsightsInputSchema,
    outputSchema: OwnerAvailabilityInsightsOutputSchema,
  },
  async input => {
    const {output} = await ownerAvailabilityInsightsPrompt(input);
    return output!;
  }
);
