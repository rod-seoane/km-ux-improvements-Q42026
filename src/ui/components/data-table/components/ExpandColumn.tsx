import { CaretDownIcon, CaretRightIcon } from '@phosphor-icons/react';
import type { ColumnDef, Row } from '@tanstack/react-table';

import { Button } from '@@/ui/primitives/button';

function ExpandRowButton<TData>({ row }: { row: Row<TData> }) {
  if (!row.getCanExpand()) return null;
  const expanded = row.getIsExpanded();
  const Icon = expanded ? CaretDownIcon : CaretRightIcon;
  return (
    <Button
      variant='ghost'
      size='icon-xs'
      aria-label={expanded ? 'Collapse row' : 'Expand row'}
      aria-expanded={expanded}
      onClick={row.getToggleExpandedHandler()}
    >
      <Icon size={14} aria-hidden />
    </Button>
  );
}

/**
 * Auto-injected as the leading column when `<DataTable expandable={...}>` is
 * set. Renders a chevron button per row that toggles the row's expanded state.
 * Rows where `getRowCanExpand` returns `false` get an empty cell instead of a
 * chevron. Sorting and hiding are disabled.
 */
export const EXPAND_COLUMN: ColumnDef<unknown> = {
  id: '__expand',
  // 40px = icon-xs button (24px) + the cell's default p-2 (16px); must match actual
  // rendered width so that column.getStart('left') produces accurate sticky offsets.
  size: 40,
  enableSorting: false,
  enableHiding: false,
  header: () => null,
  cell: ({ row }) => <ExpandRowButton row={row} />
};
