import type { ColumnDef, Row, RowSelectionState, Table as TableInstance } from '@tanstack/react-table';

import { Checkbox } from '@@/ui/primitives/checkbox';

function SelectAllCheckbox<TData>({ table }: { table: TableInstance<TData> }) {
  // Only consider rows the consumer permits — TanStack's
  // `toggleAllRowsSelected` and `getIsAllRowsSelected` both ignore per-row
  // selectability, which would let users select rows their `canSelectRow`
  // predicate explicitly disallows.
  const selectableRows = table.getRowModel().rows.filter((row) => row.getCanSelect());
  const allSelected = selectableRows.length > 0 && selectableRows.every((row) => row.getIsSelected());
  const someSelected = selectableRows.some((row) => row.getIsSelected());
  const checked = allSelected ? true : someSelected ? 'indeterminate' : false;
  // Disable when no row can be selected — e.g. consumer passed
  // `canSelectRow: () => false`. Without this, the header checkbox stays
  // clickable and the toggle silently no-ops, reading as a broken control.
  const disabled = selectableRows.length === 0;
  return (
    /**
     * The wrapping flex container locks the row height — without it, the checkbox's
     * inline baseline shifts ~2px when the indicator span appears on toggle.
     */
    <div className='flex items-center'>
      <Checkbox
        aria-label='Select all rows'
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => {
          const next = !!value;
          // Build the next selection map in a single state update — calling
          // `row.toggleSelected` per row fires `onRowSelectionChange` N times
          // and each callback resolves its TanStack updater against the same
          // stale `selection` from React closure, so only the last row would
          // survive (manifests as an indeterminate header checkbox with no
          // visible row selection).
          const prev = table.getState().rowSelection;
          const nextSelection: RowSelectionState = { ...prev };
          for (const row of selectableRows) {
            if (next) {
              nextSelection[row.id] = true;
            } else {
              delete nextSelection[row.id];
            }
          }
          table.setRowSelection(nextSelection);
        }}
      />
    </div>
  );
}

function SelectRowCheckbox<TData>({ row }: { row: Row<TData> }) {
  return (
    <div className='flex items-center'>
      <Checkbox
        aria-label='Select row'
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
      />
    </div>
  );
}

/**
 * Auto-injected as the leading column when `<DataTable selectable>` is on (or
 * second after `EXPAND_COLUMN` if `expandable` is also set). Renders a
 * tri-state header checkbox and per-row checkboxes; sorting and hiding are
 * disabled — neither makes sense for a selection column.
 */
export const SELECT_COLUMN: ColumnDef<unknown> = {
  id: '__select',
  // 40px = checkbox (16px) + px-3 padding (24px); must match actual rendered width
  // so that column.getStart('left') produces accurate sticky offsets for pinned columns.
  size: 40,
  enableSorting: false,
  enableHiding: false,
  header: ({ table }) => <SelectAllCheckbox table={table} />,
  cell: ({ row }) => <SelectRowCheckbox row={row} />
};
