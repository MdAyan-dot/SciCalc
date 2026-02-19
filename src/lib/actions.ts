
'use server';

import {
  unitConversionSuggestion,
  type UnitConversionSuggestionInput,
  type UnitConversionSuggestionOutput,
} from '@/ai/flows/unit-conversion-suggestion';

export async function getUnitConversionSuggestion(
  input: UnitConversionSuggestionInput
): Promise<UnitConversionSuggestionOutput> {
  try {
    const result = await unitConversionSuggestion(input);
    return result;
  } catch (error) {
    console.error('Error in unit conversion suggestion flow:', error);
    // In case of an error, return an empty suggestions array
    // to ensure the client-side code can handle it gracefully.
    return { suggestions: [] };
  }
}
