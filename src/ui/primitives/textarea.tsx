import * as React from 'react';

import { cn } from '../../lib/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, rows, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        data-slot='textarea'
        className={cn(
          'flex min-h-16 w-full rounded-md border border-input bg-neutral-0 px-3 py-2 text-base text-body-primary outline-none transition-[color,box-shadow]',
          // wrap-anywhere prevents field-sizing:content from stretching the textarea horizontally
          // when the value contains an unbroken run of characters with no break opportunities.
          !rows && 'field-sizing-content wrap-anywhere',
          'placeholder:text-neutral-400',
          'hover:border-border-field-hover',
          'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[1px]',
          'disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-border-disabled disabled:bg-surface-disabled disabled:text-body-primary',
          'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
