'use server';
/**
 * @fileOverview A Genkit flow for generating appealing descriptions for parking slots.
 *
 * - generateSlotDescription - A function that handles the parking slot description generation process.
 * - SlotDescriptionGeneratorInput - The input type for the generateSlotDescription function.
 * - SlotDescriptionGeneratorOutput - The return type for the generateSlotDescription function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SlotDescriptionGeneratorInputSchema = z.object({
  location: z.string().describe('The geographical location of the parking slot.'),
  features: z.array(z.string()).describe('A list of features or amenities available for the parking slot, e.g., "covered", "24/7 access", "EV charging".'),
});
export type SlotDescriptionGeneratorInput = z.infer<typeof SlotDescriptionGeneratorInputSchema>;

const SlotDescriptionGeneratorOutputSchema = z.object({
  description: z.string().describe('An appealing, clear, and concise description for the parking slot, suitable for marketing and booking platforms.'),
});
export type SlotDescriptionGeneratorOutput = z.infer<typeof SlotDescriptionGeneratorOutputSchema>;

const prompt = ai.definePrompt({
  name: 'slotDescriptionGeneratorPrompt',
  input: { schema: SlotDescriptionGeneratorInputSchema },
  output: { schema: SlotDescriptionGeneratorOutputSchema },
  prompt: `You are an expert marketing copywriter specializing in creating attractive descriptions for parking slots. Your goal is to write a clear, concise, and appealing description that highlights the key benefits and features of the parking slot to attract potential bookers.

Here are the details of the parking slot:
Location: {{{location}}}
Features: {{#if features}}{{#each features}}- {{{this}}}
{{/each}}{{else}}No specific features provided.{{/if}}

Please generate a professional and engaging description for this parking slot. Focus on making it sound desirable and convenient. The description should be a single paragraph.`,
});

const slotDescriptionGeneratorFlow = ai.defineFlow(
  {
    name: 'slotDescriptionGeneratorFlow',
    inputSchema: SlotDescriptionGeneratorInputSchema,
    outputSchema: SlotDescriptionGeneratorOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

export async function generateSlotDescription(input: SlotDescriptionGeneratorInput): Promise<SlotDescriptionGeneratorOutput> {
  return slotDescriptionGeneratorFlow(input);
}
