import { SlidersHorizontalIcon } from '@phosphor-icons/react';
import type { Table as TableInstance } from '@tanstack/react-table';

import { Button } from '@@/ui/primitives/button';
import { DropdownMenu } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuCheckboxItem } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuContent } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuLabel } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuSeparator } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuTrigger } from '@@/ui/primitives/dropdown-menu';

export type DataTableColumnVisibilityProps<TData> = {
  table: TableInstance<TData>;
};

const getColumnLabel = (id: string, header: unknown): string => (typeof header === 'string' ? header : id);

export function DataTableColumnVisibility<TData>({ table }: DataTableColumnVisibilityProps<TData>) {
  const hideableColumns = table.getAllLeafColumns().filter((column) => column.getCanHide());

  if (hideableColumns.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='plain' size='icon' aria-label='Columns'>
          <SlidersHorizontalIcon size={16} aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {hideableColumns.map((column) => (
          <DropdownMenuCheckboxItem
            key={column.id}
            checked={column.getIsVisible()}
            onCheckedChange={(value) => column.toggleVisibility(!!value)}
            onSelect={(event) => event.preventDefault()}
          >
            {getColumnLabel(column.id, column.columnDef.header)}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
