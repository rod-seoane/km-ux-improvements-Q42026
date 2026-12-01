import { CaretDownIcon, CaretUpDownIcon, CaretUpIcon } from '@phosphor-icons/react';

import { cn } from '@@/lib/utils';

export type SortState = 'none' | 'asc' | 'desc';

export function DataTableSortIndicator({ state, className }: { state: SortState; className?: string }) {
  const baseClasses = 'shrink-0';

  if (state === 'asc') {
    return (
      <CaretUpIcon size={18} aria-hidden data-testid='sort-indicator-asc' className={cn(baseClasses, className)} />
    );
  }
  if (state === 'desc') {
    return (
      <CaretDownIcon size={18} aria-hidden data-testid='sort-indicator-desc' className={cn(baseClasses, className)} />
    );
  }
  return (
    <CaretUpDownIcon
      size={18}
      aria-hidden
      data-testid='sort-indicator-none'
      className={cn(baseClasses, 'text-neutral-700', className)}
    />
  );
}
