import { useRef, type RefObject } from 'react';
import type { Table as TableInstance } from '@tanstack/react-table';

/**
 * Creates a stable ref to attach to `<DataTable ref={…}>` for advanced consumers
 * who need direct access to the TanStack table instance (e.g. to call methods
 * like `resetSorting()` or read filtered rows imperatively).
 */
export function useDataTableInstance<TData>(): RefObject<TableInstance<TData> | null> {
  return useRef<TableInstance<TData> | null>(null);
}
