import type { ReactNode } from 'react';

import { cn } from '@@/lib/utils';

export type DataTableToolbarProps = {
  search?: ReactNode;
  columnVisibility?: ReactNode;
  toolbarActions?: ReactNode;
  /**
   * Classes for the outer row. `justify-between` is the default, so a
   * `justify-*` passed here is what collapses the two groups together.
   */
  className?: string;
};

export function DataTableToolbar({ search, columnVisibility, toolbarActions, className }: DataTableToolbarProps) {
  if (!search && !columnVisibility && !toolbarActions) return null;
  return (
    <div className={cn('flex items-center justify-between gap-2 py-2', className)}>
      <div className='flex items-center gap-2'>{search}</div>
      <div className='flex items-center gap-2'>
        {columnVisibility}
        {toolbarActions}
      </div>
    </div>
  );
}
