'use client';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'framer-motion';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const calculatorButtonVariants = cva(
  'h-14 w-full rounded-xl text-xl md:text-2xl shadow-md font-sans transition-shadow duration-200',
  {
    variants: {
      variant: {
        number:
          'bg-secondary/80 text-foreground hover:bg-secondary/100 ring-primary/50',
        operator:
          'bg-accent text-accent-foreground hover:bg-accent/90 ring-accent/50',
        function:
          'bg-primary/90 text-primary-foreground hover:bg-primary ring-primary/50',
        special: 'bg-muted text-foreground/80 hover:bg-muted/80 ring-muted/50',
      },
    },
    defaultVariants: {
      variant: 'number',
    },
  }
);

export interface CalculatorButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof calculatorButtonVariants> {
  asChild?: boolean;
}

const CalculatorButton = React.forwardRef<
  HTMLButtonElement,
  CalculatorButtonProps
>(({ className, variant, ...props }, ref) => {
  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      <Button
        className={cn(calculatorButtonVariants({ variant, className }))}
        ref={ref}
        {...props}
      />
    </motion.div>
  );
});
CalculatorButton.displayName = 'CalculatorButton';

export { CalculatorButton, calculatorButtonVariants };
