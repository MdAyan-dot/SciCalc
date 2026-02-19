'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { BrainCircuit, Loader2 } from 'lucide-react';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import type { UnitConversionSuggestionOutput } from '@/ai/flows/unit-conversion-suggestion';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { getUnitConversionSuggestion } from '@/lib/actions';

const formSchema = z.object({
  value: z.string().refine((val) => !isNaN(parseFloat(val)), {
    message: 'Must be a valid number.',
  }),
  unit: z.string().min(1, 'Unit is required.'),
});

type UnitConverterPanelProps = {
  currentValue: string;
};

export function UnitConverterPanel({ currentValue }: UnitConverterPanelProps) {
  const [suggestions, setSuggestions] =
    React.useState<UnitConversionSuggestionOutput['suggestions']>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      value: '',
      unit: '',
    },
  });

  React.useEffect(() => {
    if (!isNaN(parseFloat(currentValue))) {
      form.setValue('value', currentValue);
    }
  }, [currentValue, form]);

  async function onSubmit(data: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setSuggestions([]);

    try {
      const result = await getUnitConversionSuggestion({
        value: parseFloat(data.value),
        unit: data.unit,
      });
      setSuggestions(result.suggestions);
    } catch (e) {
      setError('Failed to get suggestions. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open unit converter">
          <BrainCircuit className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>AI Unit Converter</SheetTitle>
          <SheetDescription>
            Enter a value and its unit to get smart conversion suggestions.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="value"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Value</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 1000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., meters" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Get Suggestions
            </Button>
          </form>
        </Form>

        <div className="mt-6">
          {error && <p className="text-sm text-destructive">{error}</p>}
          {suggestions.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Suggestions</h3>
              {suggestions.map((suggestion, index) => (
                <div key={index} className="p-3 bg-muted rounded-lg">
                  <p className="font-semibold text-md text-accent">
                    Convert to {suggestion.targetUnit}
                  </p>
                  {suggestion.conversionReason && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {suggestion.conversionReason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
          {!isLoading && suggestions.length === 0 && form.formState.isSubmitted && (
             <p className="text-sm text-muted-foreground text-center mt-4">No suggestions found for this unit.</p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
