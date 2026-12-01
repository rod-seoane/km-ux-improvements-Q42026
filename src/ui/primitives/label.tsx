'use client';

import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';

import { cn } from '../../lib/utils';

/**
 * Generic styled `<label>` primitive — the base shadcn label.
 *
 * **Prefer `FieldLabel` from `./field` for form-field labels.** `FieldLabel`
 * renders this component internally and adds field-specific layout (`w-fit`,
 * positioning context for the `required` asterisk gutter), the `required` and
 * `tooltip` props, and slot data attributes that wire into `Field` styling.
 *
 * Use this `Label` directly when you need a styled `<label>` *without* the
 * field-level layout — e.g. radio-item labels next to each radio button,
 * checkbox text alongside its control, or read-only display labels inside
 * complex widget rows. Inherits Radix's disabled cascade (`peer-disabled`,
 * `group-data-[disabled=true]`) so it dims correctly when its control is
 * disabled.
 */
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot='label'
      className={cn(
        'flex items-center gap-2 text-sm leading-5 font-semibold tracking-[0.24px] text-neutral-600 select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
}

export { Label };
