import type { ReactNode } from 'react';

export type DataTableSearchOptions = {
  placeholder?: string;
  debounceMs?: number;
};

export type DataTableExpandableOptions<TData> = {
  getRowCanExpand: (row: TData) => boolean;
  renderExpandedRow: (row: TData) => ReactNode;
};

export type DataTableSelectionOptions<TData> = {
  mode?: 'single' | 'multi';
  canSelectRow?: (row: TData) => boolean;
};

export type DataTableVirtualizationOptions = {
  estimateSize?: number;
  overscan?: number;
};

export type DataTableClassOverrides = {
  /**
   * The toolbar's outer row — the flex container that pushes the search box and
   * the actions to opposite ends. Pass a different `justify-*` to group them
   * instead, e.g. `justify-start` to sit the actions next to the search.
   */
  toolbar?: string;
  table?: string;
  header?: string;
  body?: string;
  cell?: string;
  row?: string;
};
