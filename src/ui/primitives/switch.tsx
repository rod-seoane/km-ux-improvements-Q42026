import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';

import { cn } from '../../lib/utils';

type SwitchProps = React.ComponentProps<typeof SwitchPrimitive.Root> & {
  variant?: 'default' | 'solid';
  /** DS Switch sizes: Regular 41 × 22 (default) and Small 30 × 16. */
  size?: 'regular' | 'small';
  labelPosition?: 'left' | 'right';
  onLabel?: React.ReactNode;
  offLabel?: React.ReactNode;
};

function Switch({
  className,
  variant = 'default',
  size = 'regular',
  labelPosition,
  onLabel = 'Yes',
  offLabel = 'No',
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: SwitchProps) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;

  const handleCheckedChange = (next: boolean) => {
    if (!isControlled) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  const isSolid = variant === 'solid';
  const isSmall = size === 'small';

  const root = (
    <SwitchPrimitive.Root
      data-slot='switch'
      data-variant={variant}
      data-size={size}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={handleCheckedChange}
      className={cn(
        'peer relative inline-flex shrink-0 items-center rounded-full outline-none transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring/50',
        isSmall ? 'h-4 w-7.5 p-0.5' : 'h-[22px] w-[41px] p-[3px]',
        isSolid
          ? 'data-[state=checked]:bg-action-primary data-[state=unchecked]:bg-neutral-300'
          : 'border border-neutral-100 bg-white',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot='switch-thumb'
        className={cn(
          'pointer-events-none block rounded-full ring-0 transition-transform',
          isSmall ? 'size-3 data-[state=checked]:translate-x-3.5' : 'size-4 data-[state=checked]:translate-x-[19px]',
          isSolid ? 'bg-white' : 'data-[state=checked]:bg-action-primary data-[state=unchecked]:bg-action-primary-100',
          'data-[state=unchecked]:translate-x-0'
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!labelPosition) {
    return root;
  }

  const label = (
    <span
      data-slot='switch-label'
      aria-hidden='true'
      className='text-sm font-semibold leading-5 text-foreground tracking-[0.24px] whitespace-nowrap'
    >
      {isChecked ? onLabel : offLabel}
    </span>
  );

  return (
    <span data-slot='switch-root' className='inline-flex items-center gap-2'>
      {labelPosition === 'left' && label}
      {root}
      {labelPosition === 'right' && label}
    </span>
  );
}

export { Switch };
