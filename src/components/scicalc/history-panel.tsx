'use client';
import { History } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

type HistoryItem = {
  expression: string;
  result: string;
};

type HistoryPanelProps = {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
};

export function HistoryPanel({ history, onSelect }: HistoryPanelProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSelect = (item: HistoryItem) => {
    onSelect(item);
    setIsOpen(false);
  };
  
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open history">
          <History className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Calculation History</SheetTitle>
          <SheetDescription>
            Here are your recent calculations. Click one to reuse it.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-4">
          {history.length === 0 ? (
            <p className="text-muted-foreground text-sm">No history yet.</p>
          ) : (
            <div className="flex flex-col-reverse">
              {history.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleSelect(item)}
                  className="w-full text-left p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <p className="text-sm text-muted-foreground truncate">
                    {item.expression}
                  </p>
                  <p className="text-2xl font-semibold text-foreground">
                    = {item.result}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
