import * as React from 'react';

import { cn } from '../../lib/utils';

export type ProgressProps = React.ComponentProps<'progress'> & {
  value: number;
  max: number;
};

/**
 * Determinate progress bar built on the native element, so the browser draws the fill and
 * exposes the value to assistive technology without a dependency or a computed width.
 */
export function Progress({ className, value, max, ...props }: ProgressProps) {
  return (
    <progress
      data-slot='progress'
      value={value}
      max={max}
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full',
        '[&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-neutral-200',
        '[&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-action-primary',
        '[&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-action-primary',
        className
      )}
      {...props}
    />
  );
}
