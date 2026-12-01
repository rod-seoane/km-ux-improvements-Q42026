import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { CheckIcon, MinusIcon } from '@phosphor-icons/react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../../lib/utils';

const checkboxVariants = cva(
  cn(
    'peer shrink-0 border bg-white border-action-primary-300 cursor-pointer transition-colors outline-none',
    'hover:bg-action-primary-300',
    'data-[state=checked]:bg-action-primary data-[state=checked]:text-neutral-100',
    'disabled:cursor-not-allowed disabled:bg-surface-disabled disabled:border-border-disabled disabled:hover:bg-surface-disabled disabled:data-[state=checked]:bg-action-primary disabled:data-[state=checked]:hover:bg-action-primary',
    'focus-visible:ring-2 focus-visible:ring-ring/50',
    'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40'
  ),
  {
    variants: {
      size: {
        regular: 'size-[18px] [&_svg]:size-3',
        small: 'size-3 [&_svg]:size-2'
      },
      /**
       * `circle` is for selecting whole objects — a card, a row, an avatar —
       * where the round target reads as "pick this one" rather than "tick this
       * option". Forms stay square.
       */
      shape: {
        square: 'rounded-[2px]',
        circle: 'rounded-full'
      }
    },
    defaultVariants: {
      size: 'regular',
      shape: 'square'
    }
  }
);

type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root> & VariantProps<typeof checkboxVariants>;

function Checkbox({ className, size, shape, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot='checkbox'
      className={cn(checkboxVariants({ size, shape }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot='checkbox-indicator'
        className='flex items-center justify-center text-current'
      >
        {props.checked === 'indeterminate' ? (
          <MinusIcon weight='bold' aria-hidden='true' />
        ) : (
          <CheckIcon weight='bold' aria-hidden='true' />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

type CheckboxVisualProps = VariantProps<typeof checkboxVariants> & {
  checked?: boolean | 'indeterminate';
  className?: string;
};

/**
 * A checkbox that is only a picture of one.
 *
 * Use inside another interactive element — a menu item, a dropdown option row —
 * where the row itself owns the state and the tick is decoration. {@link Checkbox}
 * is a `<button role="checkbox">`, so nesting it there is interactive content
 * inside interactive content; papering over it with `aria-hidden` on a focusable
 * element is its own axe finding (`aria-hidden-focus`), and `tabIndex={-1}` keeps
 * it out of the tab order but not out of `focus()` or a focus trap's scan.
 *
 * Shares {@link checkboxVariants} with the real thing so the two cannot drift.
 * The pointer and focus affordances are dropped: neither means anything on an
 * element that cannot be clicked or focused.
 */
function CheckboxVisual({ checked, className, size, shape }: CheckboxVisualProps) {
  return (
    <span
      data-slot='checkbox-visual'
      data-state={checked === 'indeterminate' ? 'indeterminate' : checked ? 'checked' : 'unchecked'}
      aria-hidden='true'
      className={cn(
        checkboxVariants({ size, shape }),
        'inline-flex items-center justify-center cursor-auto focus-visible:ring-0',
        className
      )}
    >
      {checked === 'indeterminate' ? (
        <MinusIcon weight='bold' aria-hidden='true' />
      ) : (
        checked && <CheckIcon weight='bold' aria-hidden='true' />
      )}
    </span>
  );
}

export { Checkbox, CheckboxVisual, checkboxVariants };
