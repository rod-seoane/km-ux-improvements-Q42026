import type { ColumnDef } from '@tanstack/react-table';

import type { SortState } from './components/DataTableSortIndicator';

/**
 * Default `getRowId` for `<DataTable>`. Looks for an `id` field of type string
 * on each row (the convention across this codebase) and falls back to the row
 * index. Consumers can override per-table via the `getRowId` prop.
 */
export const defaultGetRowId = <TData>(row: TData, index: number): string => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const id = (row as any)?.id;
  return typeof id === 'string' ? id : String(index);
};

/**
 * Resolve a column's stable id. TanStack's `ColumnDef` is a discriminated union
 * — `accessorKey` only exists on the `AccessorKeyColumnDef` member — so direct
 * access fails type-check. The narrow cast keeps the call sites clean.
 */
export const getColumnId = <TData>(column: ColumnDef<TData>): string | undefined => {
  const accessorKey = (column as { accessorKey?: PropertyKey }).accessorKey;
  return column.id ?? (accessorKey ? String(accessorKey) : undefined);
};

/**
 * Bridges TanStack's sort direction (`false | 'asc' | 'desc'`) to our
 * `SortState` ('none' | 'asc' | 'desc'). The only difference is replacing
 * `false` with `'none'` so consumers don't have to handle two falsy types.
 */
export const toSortState = (sortDir: false | 'asc' | 'desc'): SortState => (sortDir === false ? 'none' : sortDir);

/**
 * Lookup table from internal `SortState` to the `aria-sort` attribute values
 * defined by ARIA. Used on sortable header cells.
 */
export const ARIA_SORT_BY_STATE = {
  none: 'none',
  asc: 'ascending',
  desc: 'descending'
} as const;
