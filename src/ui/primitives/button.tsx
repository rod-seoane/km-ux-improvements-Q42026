import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../../lib/utils';
import { Spinner } from '@@/ui/components/Spinner';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-base font-normal transition-all disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 shrink-0 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 cursor-pointer',
  {
    variants: {
      variant: {
        // ━━━ New design system variants ━━━
        primary:
          'bg-surface-action-primary text-text-on-primary border-[1.25px] border-solid border-border-active-primary hover:bg-surface-action-hover-primary hover:border-border-active-primary-hover disabled:bg-surface-action-disabled disabled:text-text-on-primary disabled:border-border-active-disabled',
        secondary:
          'bg-transparent text-text-on-transparent border-[1.25px] border-solid border-border-active-primary hover:bg-white hover:border-border-active-primary-hover hover:text-text-field-hover disabled:border-border-active-disabled disabled:text-text-action-disabled',
        formControls:
          'bg-surface-action-secondary text-text-on-secondary border border-solid border-border-active-secondary hover:bg-surface-action-hover-tertiary hover:border-border-active-secondary-hover hover:text-neutral-700 disabled:bg-surface-action-secondary-disabled disabled:text-text-action-disabled disabled:border-border-active-disabled',
        ghost:
          'bg-transparent text-text-on-transparent font-semibold hover:text-text-field-hover disabled:text-text-action-disabled',
        // Colored background: a borderless filled button for non-white surfaces (hero banners, colored
        // cards). White default fill with a subtle off-white hover, and normal-weight blue text. No border
        // — the light fill alone separates it from the colored surface.
        coloredBackground:
          'bg-neutral-0 text-text-on-transparent hover:bg-neutral-50 disabled:bg-neutral-200 disabled:text-text-on-primary',
        plain:
          'bg-white text-text-on-secondary border border-solid border-neutral-200 hover:bg-neutral-100 disabled:bg-surface-action-secondary-disabled disabled:text-text-action-disabled disabled:border-border-active-disabled',
        // Primary destructive: filled red. One per surface. Irreversible actions only (delete, remove permanently).
        // Only use inside a Modal or Dialog, always paired with a cancel button.
        destructive:
          'bg-destructive text-neutral-100 border-[1.25px] border-solid border-error-600 hover:bg-error-600 disabled:bg-surface-disabled disabled:text-text-on-primary disabled:border-border-disabled focus-visible:ring-destructive/20',
        // Secondary destructive: outlined red. Significant-but-reversible actions (disconnect, unlink, revoke).
        'destructive-secondary':
          'bg-transparent text-error-500 border-[1.25px] border-solid border-error-200 hover:bg-surface-action-hover-secondary hover:border-error-300 disabled:bg-surface-action-secondary-disabled disabled:text-text-action-disabled disabled:border-border-active-disabled focus-visible:ring-destructive/20',
        // Ghost destructive: text-only red. Low-emphasis removals (clear filters, remove tag).
        'destructive-ghost':
          'bg-transparent text-error-500 font-semibold hover:bg-surface-action-hover-secondary hover:text-error-600 disabled:text-text-action-disabled focus-visible:ring-destructive/20',
        link: 'text-primary underline-offset-4 hover:underline'
      },
      size: {
        // ━━━ New design system sizes ━━━
        regular: 'h-10 px-3 py-0 rounded-md text-base leading-base [&_svg:not([class*="size-"])]:size-6',
        small: 'h-8 px-2 py-0 rounded-md text-sm! leading-sm [&_svg:not([class*="size-"])]:size-4',
        xs: 'h-6 px-2 py-0 rounded-sm text-xs! leading-xs [&_svg:not([class*="size-"])]:size-4',

        // ━━━ Icon sizes (square, no text sizing) ━━━
        icon: 'size-8 min-w-8 p-0 rounded-md [&_svg:not([class*="size-"])]:size-[18px]',
        'icon-regular': 'size-10 min-w-10 p-0 rounded-md [&_svg:not([class*="size-"])]:size-6',
        'icon-xs': 'size-6 min-w-6 p-0 rounded-sm [&_svg:not([class*="size-"])]:size-4'
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-fit'
      }
    },
    compoundVariants: [],
    defaultVariants: {
      variant: 'primary',
      size: 'small',
      fullWidth: false
    }
  }
);

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
    tooltip?: string;
  };

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, asChild = false, isLoading = false, tooltip, children, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';

    const ariaLabel = props['aria-label'] ?? tooltip;

    const button = (
      <Comp
        data-slot='button'
        className={cn(
          buttonVariants({ variant, size, fullWidth, className }),
          isLoading && 'pointer-events-none opacity-70'
        )}
        ref={ref}
        aria-busy={isLoading || undefined}
        aria-label={ariaLabel}
        {...props}
      >
        {isLoading ? (
          <span className='relative inline-flex items-center justify-center'>
            <span className='invisible contents'>{children}</span>
            <span className='absolute inset-0 flex items-center justify-center'>
              <Spinner size='sm' className='text-current' />
            </span>
          </span>
        ) : (
          children
        )}
      </Comp>
    );

    if (!tooltip) {
      return button;
    }

    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent>{tooltip}</TooltipContent>
      </Tooltip>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants, type ButtonProps };
