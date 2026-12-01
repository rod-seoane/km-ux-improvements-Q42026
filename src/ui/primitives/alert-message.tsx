import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { WarningIcon } from '@phosphor-icons/react';

import { cn } from '@@/lib/utils';

/**
 * Inline alert message ("Message Box") shown within forms and content areas.
 *
 * A single-row banner with a leading warning icon, a coloured left accent
 * border, and a semantic background. Use `heavy` for a filled dark background
 * and `rounded` for pill corners. Content is passed as children so it can
 * include inline links or emphasis; descendant links are recoloured to match
 * the variant.
 */
const alertMessageVariants = cva(
  // `underline!` is important because a global unlayered `a { text-decoration: inherit }`
  // reset (theme/shadcn.css) otherwise wins over Tailwind's layered utilities.
  'flex w-full items-center gap-2 border border-l-4 border-solid px-4 py-2 text-sm leading-5 [&>svg]:size-4 [&>svg]:shrink-0 [&_a]:underline!',
  {
    variants: {
      variant: {
        info: '',
        warning: '',
        success: '',
        error: ''
      },
      heavy: {
        true: 'text-body-on-dark',
        false: 'text-body-primary'
      },
      rounded: {
        true: 'rounded-[2rem]',
        false: 'rounded-sm'
      }
    },
    compoundVariants: [
      // Light backgrounds — links use the shared action colour.
      {
        variant: 'info',
        heavy: false,
        class: 'bg-info-50 border-info-400 [&>svg]:text-info-400 [&_a]:text-action-primary'
      },
      {
        variant: 'warning',
        heavy: false,
        class: 'bg-warning-50 border-warning-600 [&>svg]:text-warning-400 [&_a]:text-action-primary'
      },
      {
        variant: 'success',
        heavy: false,
        class: 'bg-success-50 border-success-200 [&>svg]:text-success-300 [&_a]:text-action-primary'
      },
      {
        variant: 'error',
        heavy: false,
        class: 'bg-error-50 border-error-200 [&>svg]:text-error-400 [&_a]:text-action-primary'
      },
      // Heavy (filled) backgrounds — icon turns light; links use the variant tint.
      {
        variant: 'info',
        heavy: true,
        class: 'bg-info-600 border-info-400 [&>svg]:text-body-on-dark [&_a]:text-info-200'
      },
      {
        variant: 'warning',
        heavy: true,
        class: 'bg-warning-600 border-warning-500 [&>svg]:text-body-on-dark [&_a]:text-warning-200'
      },
      {
        variant: 'success',
        heavy: true,
        class: 'bg-success-600 border-success-500 [&>svg]:text-body-on-dark [&_a]:text-success-200'
      },
      {
        variant: 'error',
        heavy: true,
        class: 'bg-error-600 border-error-400 [&>svg]:text-body-on-dark [&_a]:text-error-200'
      }
    ],
    defaultVariants: {
      variant: 'info',
      heavy: false,
      rounded: false
    }
  }
);

export interface AlertMessageProps
  extends React.ComponentPropsWithoutRef<'div'>, VariantProps<typeof alertMessageVariants> {}

const AlertMessage = React.forwardRef<HTMLDivElement, AlertMessageProps>(
  ({ className, variant, heavy, rounded, role = 'status', children, ...props }, ref) => (
    <div
      ref={ref}
      role={role}
      data-slot='alert-message'
      className={cn(alertMessageVariants({ variant, heavy, rounded }), className)}
      {...props}
    >
      <WarningIcon aria-hidden='true' />
      <div className='min-w-0 flex-1'>{children}</div>
    </div>
  )
);
AlertMessage.displayName = 'AlertMessage';

export { AlertMessage, alertMessageVariants };
