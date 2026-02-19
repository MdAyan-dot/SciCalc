'use server';
/**
 * @fileOverview This file provides a Genkit flow for suggesting unit conversions.
 *
 * - unitConversionSuggestion - A function that suggests more suitable or conventional units for a given value and unit.
 * - UnitConversionSuggestionInput - The input type for the unitConversionSuggestion function.
 * - UnitConversionSuggestionOutput - The return type for the unitConversionSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const UnitConversionSuggestionInputSchema = z.object({
  value: z.number().describe('The numerical value of the calculation result.'),
  unit: z.string().describe('The unit of the calculated value (e.g., "meters", "seconds", "grams").'),
});
export type UnitConversionSuggestionInput = z.infer<typeof UnitConversionSuggestionInputSchema>;

// Output Schema
const UnitConversionSuggestionOutputSchema = z.object({
  suggestions: z.array(z.object({
    targetUnit: z.string().describe('A more suitable or conventional unit to convert to (e.g., "kilometers", "minutes", "kilograms").'),
    conversionReason: z.string().optional().describe('An optional explanation for why this unit is suggested.'),
  })).describe('An array of suggested unit conversions.'),
});
export type UnitConversionSuggestionOutput = z.infer<typeof UnitConversionSuggestionOutputSchema>;

// Prompt definition
const unitConversionSuggestionPrompt = ai.definePrompt({
  name: 'unitConversionSuggestionPrompt',
  input: {schema: UnitConversionSuggestionInputSchema},
  output: {schema: UnitConversionSuggestionOutputSchema},
  prompt: `You are an intelligent unit conversion assistant.
Given a numerical value and its unit, your task is to suggest more suitable or conventional units for conversion.
Think step-by-step and provide suggestions that would be useful in a typical context.
Do not perform the conversion calculation yourself; only suggest the target unit and a brief reason.
If no more suitable units are apparent, return an empty array of suggestions.

Value: {{{value}}}
Unit: {{{unit}}}

Example:
Input:
Value: 1000
Unit: meters
Output:
{
  "suggestions": [
    {
      "targetUnit": "kilometers",
      "conversionReason": "Kilometers are a more conventional unit for large distances."
    }
  ]
}

Input:
Value: 120
Unit: seconds
Output:
{
  "suggestions": [
    {
      "targetUnit": "minutes",
      "conversionReason": "Minutes are a more conventional unit for durations around this length."
    }
  ]
}

Input:
Value: 0.5
Unit: kilograms
Output:
{
  "suggestions": [
    {
      "targetUnit": "grams",
      "conversionReason": "Grams are often used for smaller masses, and 500g is a common measure."
    }
  ]
}

Input:
Value: 5
Unit: apples
Output:
{
  "suggestions": []
}

Provide your response in JSON format according to the output schema.`,
});

// Flow definition
const unitConversionSuggestionFlow = ai.defineFlow(
  {
    name: 'unitConversionSuggestionFlow',
    inputSchema: UnitConversionSuggestionInputSchema,
    outputSchema: UnitConversionSuggestionOutputSchema,
  },
  async (input) => {
    const {output} = await unitConversionSuggestionPrompt(input);
    // Ensure output is not null before returning.
    if (!output) {
      throw new Error('Failed to get unit conversion suggestions from the model.');
    }
    return output;
  }
);

// Wrapper function
export async function unitConversionSuggestion(
  input: UnitConversionSuggestionInput
): Promise<UnitConversionSuggestionOutput> {
  return unitConversionSuggestionFlow(input);
}
