import * as React from 'react';

import { cn } from '../../lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        data-slot='input'
        className={cn(
          'flex h-9 w-full min-w-0 rounded-md border border-input bg-neutral-0 px-2 py-2 text-base text-body-primary outline-none transition-[color,box-shadow] [color-scheme:light]',
          // Chrome lays out the date/time shadow parts inside the input, and `display: flex`
          // shrink-wraps them so the picker indicator lands beside the text instead of at the
          // trailing edge. These types need a block box; text and file inputs keep `flex`.
          '[&[type=date]]:block [&[type=datetime-local]]:block [&[type=month]]:block [&[type=time]]:block [&[type=week]]:block',
          'file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
          'placeholder:text-neutral-400',
          'hover:border-border-field-hover',
          'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[1px]',
          'disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-border-disabled disabled:bg-surface-disabled disabled:text-body-primary',
          'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
          'data-[success=true]:border-success-400 data-[success=true]:ring-success-400/20',
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
