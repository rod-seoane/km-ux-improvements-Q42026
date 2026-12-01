import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnPinningState,
  type ExpandedState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type Table as TableInstance,
  type VisibilityState
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  Fragment,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type ReactNode
} from 'react';

import { LockSimpleIcon, LockSimpleOpenIcon } from '@phosphor-icons/react';
import { Spinner } from '@@/ui/components/Spinner';
import { cn } from '@@/lib/utils';
import { Button } from '@@/ui/primitives/button';
import { Skeleton } from '@@/ui/primitives/skeleton';
import { Table } from '@@/ui/primitives/table';
import { TableBody } from '@@/ui/primitives/table';
import { TableCell } from '@@/ui/primitives/table';
import { TableHead } from '@@/ui/primitives/table';
import { TableHeader } from '@@/ui/primitives/table';
import { TableRow } from '@@/ui/primitives/table';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';

import { useControlledState } from './hooks/useControlledState';
import { useInfiniteScrollSentinel } from './hooks/useInfiniteScrollSentinel';

import { DataTableActionsCell } from './components/DataTableActionsCell';
import { DataTableInlineActions } from './components/DataTableInlineActions';
import { DataTableColumnVisibility } from './components/DataTableColumnVisibility';
import { DataTableEmptyState } from './components/DataTableEmptyState';
import { DataTablePagination, type DataTablePaginationProps } from './components/DataTablePagination';
import { DataTableResizeHandle } from './components/DataTableResizeHandle';
import { DataTableSearch } from './components/DataTableSearch';
import { DataTableSortIndicator } from './components/DataTableSortIndicator';
import { DataTableToolbar } from './components/DataTableToolbar';
import { EXPAND_COLUMN } from './components/ExpandColumn';
import { SELECT_COLUMN } from './components/SelectColumn';

import type {
  DataTableClassOverrides,
  DataTableExpandableOptions,
  DataTableSearchOptions,
  DataTableSelectionOptions,
  DataTableVirtualizationOptions
} from './types';
import { ARIA_SORT_BY_STATE, defaultGetRowId, getColumnId, toSortState } from './utils';

export type { ColumnDef, TableInstance };
export type {
  DataTableSearchOptions,
  DataTableExpandableOptions,
  DataTableSelectionOptions,
  DataTableVirtualizationOptions,
  DataTableClassOverrides
} from './types';

export type DataTableProps<TData> = {
  data: TData[];
  columns: ColumnDef<TData>[];
  getRowId?: (row: TData, index: number) => string;
  multiSort?: boolean;
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  searchable?: boolean;
  searchOptions?: DataTableSearchOptions;
  searchTerm?: string;
  onSearchTermChange?: (term: string) => void;
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
  columnVisibility?: boolean;
  visibility?: VisibilityState;
  onVisibilityChange?: (visibility: VisibilityState) => void;
  selectable?: boolean;
  selectionOptions?: DataTableSelectionOptions<TData>;
  selection?: RowSelectionState;
  onSelectionChange?: (selection: RowSelectionState) => void;
  pagination?: DataTablePaginationProps;
  virtualized?: boolean;
  virtualizationOptions?: DataTableVirtualizationOptions;
  expandable?: DataTableExpandableOptions<TData>;
  expanded?: ExpandedState;
  onExpandedChange?: (expanded: ExpandedState) => void;
  toolbarActions?: ReactNode;
  onRowClick?: (row: TData) => void;
  isLoading?: boolean;
  skeletonRowCount?: number;
  /**
   * Custom replacement for the empty-rows placeholder. Rendered whenever
   * `data` filters down to zero rows, regardless of whether filters are
   * active — the built-in placeholder works in both cases.
   */
  noResultsState?: ReactNode;
  /** Apply alternating-row background for visual scanning (zebra striping). */
  striped?: boolean;
  /**
   * Predicate that marks individual rows as disabled — they render with
   * reduced opacity and `pointer-events: none`, so checkboxes, action menus,
   * expand chevrons, and `onRowClick` are all inert for that row.
   */
  getRowDisabled?: (row: TData) => boolean;
  // Per-row classes, merged after zebra striping and `classOverrides.row` so they win.
  //
  // For state a row carries in the data — a deactivated record, say — where
  // `getRowDisabled` would go too far by making the row inert.
  getRowClassName?: (row: TData) => string | undefined;
  classOverrides?: DataTableClassOverrides;
  /**
   * When true, the table expands to its natural content height with no internal
   * scroll container — use this for DataTable instances embedded in modals or
   * cards where the parent controls scrolling.
   */
  naturalHeight?: boolean;
  /**
   * Let users drag a header's right edge to resize its column. Switches the
   * table to fixed layout with explicit column widths. Columns opt out with
   * `enableResizing: false` and are floored at 80px unless they set `minSize`.
   */
  enableColumnResizing?: boolean;
};

const DEFAULT_VIRTUAL_ROW_HEIGHT = 40;
const DEFAULT_VIRTUAL_OVERSCAN = 10;

/**
 * Per-column overrides for the auto-injected utility columns. Both shrink to
 * content (`w-px`) so they don't grow to absorb spare horizontal space on wide
 * viewports. The select column also re-introduces right padding — the `Table`
 * primitive strips it for any cell containing a checkbox, which leaves the
 * selection column hugging the column after it.
 */
const UTILITY_COLUMN_CLASSES: Record<string, string> = {
  __expand: 'w-px',
  // `px-3` (left + right) so the body checkbox lines up under the header
  // checkbox — the header gets 12px from its own `px-3`, but the primitive's
  // body `p-2` would otherwise leave 8px on the left only.
  __select: 'w-px [&:has([role=checkbox])]:px-3'
};
const utilityColumnClass = (columnId: string) => UTILITY_COLUMN_CLASSES[columnId];

/**
 * Columns that should shrink to fit their content rather than being capped by
 * `maxWidth: column.getSize()` — utility columns (`__select`, `__expand`) and
 * action columns. They're paired with `w-px whitespace-nowrap` on header + body
 * cells so the browser shrinks them under `table-auto` to exactly the content
 * width.
 */
const shrinksToContent = (column: { id: string }): boolean =>
  !!UTILITY_COLUMN_CLASSES[column.id] || column.id === 'actions';

/** Width of the pin toggle (`size-6` button + `ml-1`), added to the header's cap so it doesn't eat into the label. */
const PIN_TOGGLE_WIDTH = 28;

/**
 * Sticky header cell. Applied per-cell rather than on <thead> to avoid nested-sticky
 * breakage: a sticky <th> inside a sticky <thead> has its vertical range scoped to the
 * row group, so it scrolls away during vertical scroll even with top-0. border-b
 * replaces the <tr> border, which would scroll away with the row. hover:bg-neutral-50
 * overrides the <tr>'s semi-transparent hover:bg-muted/50, which bg-inherit would
 * otherwise pick up and make the header transparent.
 */
const STICKY_HEADER_CELL = 'sticky top-0 z-10 bg-inherit group-hover:bg-neutral-50 border-b border-neutral-100';

/** Floor for resizable columns that don't declare their own `minSize`. */
const DEFAULT_RESIZABLE_MIN_SIZE = 80;

/**
 * Map `column.meta.align` to text + flex justification classes. Cells use only
 * the text alignment; the sort-header button is a flex container so it also
 * needs `justify-*` to push the label + caret to the chosen edge.
 */
type ColumnAlign = 'left' | 'right' | 'center';
const ALIGN_TEXT: Record<ColumnAlign, string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center'
};
const ALIGN_FLEX: Record<ColumnAlign, string> = {
  left: 'justify-start',
  right: 'justify-end',
  center: 'justify-center'
};
const alignClass = (align: ColumnAlign | undefined) => (align ? ALIGN_TEXT[align] : undefined);
const alignFlexClass = (align: ColumnAlign | undefined) => (align ? ALIGN_FLEX[align] : undefined);

/**
 * Width style for a header cell. Default mode caps growth with `maxWidth` under
 * `table-auto`. Resize mode sets an explicit `width` for fixed layout — except
 * the actions column, which stays width-less so it absorbs leftover space.
 */
function headerSizeStyle(columnId: string, width: number, resizable: boolean): CSSProperties | undefined {
  if (resizable) return columnId === 'actions' ? undefined : { width };
  return shrinksToContent({ id: columnId }) ? undefined : { maxWidth: width };
}

function DataTableInner<TData>(
  {
    data,
    columns,
    getRowId,
    multiSort = false,
    sorting: sortingProp,
    onSortingChange,
    searchable = false,
    searchOptions,
    searchTerm: searchTermProp,
    onSearchTermChange,
    columnFilters: columnFiltersProp,
    onColumnFiltersChange,
    columnVisibility = false,
    visibility: visibilityProp,
    onVisibilityChange,
    selectable = false,
    selectionOptions,
    selection: selectionProp,
    onSelectionChange,
    pagination,
    virtualized = false,
    virtualizationOptions,
    expandable,
    expanded: expandedProp,
    onExpandedChange,
    toolbarActions,
    onRowClick,
    isLoading = false,
    skeletonRowCount = 6,
    noResultsState,
    striped = true,
    getRowDisabled,
    getRowClassName,
    classOverrides,
    naturalHeight = false,
    enableColumnResizing = false
  }: DataTableProps<TData>,
  ref: ForwardedRef<TableInstance<TData>>
) {
  /**
   * Each state slice is a controlled/uncontrolled hybrid: the consumer can pass
   * `value` + `onChange` to take ownership, or omit both and let the hook own
   * it internally. See `useControlledState` for the mechanic.
   */
  const [sorting, setSorting] = useControlledState<SortingState>(sortingProp, onSortingChange, []);
  const [searchTerm, setSearchTerm] = useControlledState<string>(searchTermProp, onSearchTermChange, '');
  const [columnFilters, setColumnFilters] = useControlledState<ColumnFiltersState>(
    columnFiltersProp,
    onColumnFiltersChange,
    []
  );
  const [selection, setSelection] = useControlledState<RowSelectionState>(selectionProp, onSelectionChange, {});
  const [expanded, setExpanded] = useControlledState<ExpandedState>(expandedProp, onExpandedChange, {});

  /**
   * Visibility's initial value is special: derived from `column.meta.defaultHidden`
   * on the columns the consumer passed in, so a column flagged hidden-by-default
   * starts off hidden when uncontrolled. Computed once at mount — visibility
   * mutates through TanStack from then on, and we don't want recomputing the
   * "initial" each render to clobber user toggles.
   */
  const initialVisibility = useMemo<VisibilityState>(() => {
    const next: VisibilityState = {};
    for (const column of columns) {
      const id = getColumnId(column);
      if (id && column.meta?.defaultHidden) next[id] = false;
    }
    return next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [visibility, setVisibility] = useControlledState<VisibilityState>(
    visibilityProp,
    onVisibilityChange,
    initialVisibility
  );

  /**
   * Build the column list TanStack actually sees, in three transforms:
   *
   *   1. Convert any column flagged with `meta.actions` (and no explicit `cell`)
   *      into an action menu cell. Sorting and hiding are auto-disabled for the
   *      column — both are nonsense for an actions column.
   *   2. Prepend the selection checkbox column when `selectable` is on.
   *   3. Prepend the expand chevron column when `expandable` is set.
   *
   * Order matters — both `unshift`s mean: expand first, then select, then user
   * columns. Final left-to-right: [expand?] [select?] [...user columns].
   */
  const resolvedColumns = useMemo<ColumnDef<TData>[]>(() => {
    const withActionDefaults = columns.map((column) => {
      const actionsBuilder = column.meta?.actions;
      // Any column conventionally named `actions` gets its header hidden,
      // regardless of whether it uses `meta.actions` or a custom `cell` —
      // action columns are self-evident from their icons and don't need a label.
      const isActionsByConvention = column.id === 'actions';
      if (!actionsBuilder || column.cell) {
        return isActionsByConvention ? ({ ...column, header: () => null } as ColumnDef<TData>) : column;
      }
      const layout = column.meta?.actionsLayout ?? 'menu';
      const sampleActionCount = data[0] ? actionsBuilder(data[0]).length : 1;
      // Action cells are tight by design — TanStack's default `size: 150` is
      // way too wide. Pick a default that fits the actual buttons:
      //   - inline: each icon button is ~28px + a 4px gap, plus 24px cell padding.
      //   - menu: a single kebab button + cell padding.
      // Consumers can override with `size` on the column def.
      const defaultSize = layout === 'inline' ? Math.max(56, sampleActionCount * 32 + 24) : 56;
      // Cast: overriding `header` to a function narrows away the
      // string-header branch of TanStack's `ColumnDef` discriminated union, which
      // then demands an `id` we don't necessarily have. The runtime is fine.
      return {
        ...column,
        enableSorting: false,
        enableHiding: false,
        size: column.size ?? defaultSize,
        // Action columns intentionally render no header label — the kebab/icon
        // triggers are self-evident, and an "Actions" title is just noise.
        header: () => null,
        cell: ({ row }) =>
          layout === 'inline' ? (
            <DataTableInlineActions actions={actionsBuilder(row.original)} />
          ) : (
            <DataTableActionsCell actions={actionsBuilder(row.original)} />
          )
      } as ColumnDef<TData>;
    });
    const next: ColumnDef<TData>[] = [...withActionDefaults];
    if (selectable) next.unshift(SELECT_COLUMN as ColumnDef<TData>);
    if (expandable) next.unshift(EXPAND_COLUMN as ColumnDef<TData>);
    if (!enableColumnResizing) return next;
    // Utility + actions columns aren't resizable, and skip the 80px floor —
    // it would clamp their 40/56px sizes up.
    return next.map((column) =>
      shrinksToContent({ id: getColumnId(column) ?? '' })
        ? { ...column, enableResizing: false }
        : { ...column, minSize: column.minSize ?? DEFAULT_RESIZABLE_MIN_SIZE }
    );
    // `data` is read for action-count sampling at mount; intentionally not in
    // deps so column sizes stay stable as data changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [columns, selectable, expandable, enableColumnResizing]);

  const firstRealColumnId = useMemo(
    () =>
      resolvedColumns
        .map((col) => getColumnId(col))
        .find(
          (id): id is string => !!id && !['__select', '__expand', 'actions'].includes(id) && visibility[id] !== false
        ),
    [resolvedColumns, visibility]
  );

  // Derived each render so utility columns added after mount (e.g. `selectable`
  // flipping with edit mode) are pinned too; only the user's lock toggle is state.
  const [firstColumnPinned, setFirstColumnPinned] = useState(true);
  const columnPinning = useMemo<ColumnPinningState>(() => {
    const existingIds = new Set(resolvedColumns.map((col) => getColumnId(col)));
    const left = ['__expand', '__select', firstColumnPinned ? firstRealColumnId : undefined].filter(
      (id): id is string => !!id && existingIds.has(id)
    );
    return { left, right: existingIds.has('actions') ? ['actions'] : [] };
  }, [resolvedColumns, firstRealColumnId, firstColumnPinned]);

  /**
   * TanStack's `enableRowSelection` accepts `boolean | (row) => boolean`. When
   * the consumer passes `selectionOptions.canSelectRow`, wrap it so TanStack's
   * internal `Row<TData>` is unwrapped to the consumer's row data — the
   * consumer thinks in terms of their own row shape, not TanStack's wrapper.
   */
  const enableRowSelection: boolean | ((row: Row<TData>) => boolean) = selectionOptions?.canSelectRow
    ? (row: Row<TData>) => selectionOptions.canSelectRow!(row.original)
    : true;

  const table = useReactTable({
    data,
    columns: resolvedColumns,
    state: {
      sorting,
      globalFilter: searchTerm,
      columnFilters,
      columnVisibility: visibility,
      rowSelection: selection,
      expanded,
      columnPinning
    },
    enableRowSelection,
    enableMultiRowSelection: selectionOptions?.mode !== 'single',
    getRowCanExpand: expandable ? (row) => expandable.getRowCanExpand(row.original) : undefined,
    getRowId: getRowId ?? defaultGetRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    enableMultiSort: multiSort,
    enableSortingRemoval: true,
    sortDescFirst: false,
    // TanStack defaults `enableColumnResizing` to true, so pass the prop through
    // explicitly — when false, `column.getCanResize()` is false everywhere.
    enableColumnResizing,
    columnResizeMode: 'onChange',
    onSortingChange: (updater) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater;
      setSorting(next);
    },
    onGlobalFilterChange: (updater) => {
      const next = typeof updater === 'function' ? (updater as (prev: string) => string)(searchTerm) : updater;
      setSearchTerm(next ?? '');
    },
    onColumnFiltersChange: (updater) => {
      const next = typeof updater === 'function' ? updater(columnFilters) : updater;
      setColumnFilters(next);
    },
    onColumnVisibilityChange: (updater) => {
      const next = typeof updater === 'function' ? updater(visibility) : updater;
      setVisibility(next);
    },
    onRowSelectionChange: (updater) => {
      const next = typeof updater === 'function' ? updater(selection) : updater;
      setSelection(next);
    },
    onExpandedChange: (updater) => {
      const next = typeof updater === 'function' ? updater(expanded) : updater;
      setExpanded(next);
    }
  });

  /**
   * Expose the underlying TanStack table instance through the forwarded ref so
   * advanced consumers can call methods imperatively — `resetSorting()`,
   * `getFilteredRowModel()` for export-to-CSV, faceted-filter helpers, etc.
   * `useDataTableInstance` is the typed convenience wrapper around `useRef`
   * for this; see the `EscapeHatch` story for an example.
   */
  useImperativeHandle(ref, () => table, [table]);

  // When searchable is uncontrolled, render the DataTableSearch input above the table.
  const showSearchInput = searchable && searchTermProp === undefined;
  const searchSlot = showSearchInput ? (
    <DataTableSearch
      value={searchTerm}
      onChange={setSearchTerm}
      placeholder={searchOptions?.placeholder}
      debounceMs={searchOptions?.debounceMs}
    />
  ) : null;
  const visibilitySlot = columnVisibility ? <DataTableColumnVisibility table={table} /> : null;

  const { rows: tableRows } = table.getRowModel();

  /**
   * Resize mode gives every column an explicit width and relies on one width-less
   * column to absorb leftover space, so drags track the cursor 1:1. That's the
   * actions column when present; otherwise an empty trailing filler cell.
   */
  const showFillerColumn =
    enableColumnResizing && !table.getVisibleLeafColumns().some((column) => column.id === 'actions');
  const fillerColSpan = showFillerColumn ? 1 : 0;
  const fillerCell = showFillerColumn ? <TableCell aria-hidden className='p-0' /> : null;
  const scrollRef = useRef<HTMLDivElement>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Show the pin toggle only when the table actually overflows horizontally —
  // pinning has no effect on tables whose content fits without scrolling.
  const [showPinToggle, setShowPinToggle] = useState(false);
  useEffect(() => {
    // For virtualized tables the scroll owner is the outer scrollRef div;
    // for standard tables it's the Table primitive's container div.
    const el = virtualized ? scrollRef.current : tableContainerRef.current;
    if (!el) return;

    const check = () => setShowPinToggle(el.scrollWidth > el.clientWidth);
    check();

    const observer = new ResizeObserver(check);
    observer.observe(el);
    // Also observe the inner <table> element: column visibility changes alter
    // the table's intrinsic width without resizing the scroll container itself.
    const tableEl = el.querySelector('table');
    if (tableEl) observer.observe(tableEl);

    return () => observer.disconnect();
  }, [virtualized]);

  const virtualizedLoadMore = virtualized && pagination?.mode === 'loadMore' ? pagination : undefined;

  const rowVirtualizer = useVirtualizer({
    count: tableRows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => virtualizationOptions?.estimateSize ?? DEFAULT_VIRTUAL_ROW_HEIGHT,
    overscan: virtualizationOptions?.overscan ?? DEFAULT_VIRTUAL_OVERSCAN,
    enabled: virtualized
  });
  const virtualRows = virtualized ? rowVirtualizer.getVirtualItems() : [];
  const totalSize = virtualized ? rowVirtualizer.getTotalSize() : 0;
  const paddingTop = virtualRows[0]?.start ?? 0;
  const paddingBottom = totalSize - (virtualRows.at(-1)?.end ?? 0);

  /**
   * Wire infinite scroll for the virtualized + load-more combo. The hook
   * attaches an IntersectionObserver to the sentinel rendered below the table;
   * when the sentinel scrolls into view, `onLoadMore` fires.
   */
  useInfiniteScrollSentinel({
    enabled: virtualized && !!virtualizedLoadMore?.hasMore && !virtualizedLoadMore.isLoadingMore,
    rootRef: scrollRef,
    sentinelRef,
    onTrigger: () => virtualizedLoadMore?.onLoadMore()
  });

  const renderRow = (row: Row<TData>, dataIndex?: number) => {
    const isExpanded = expandable && row.getIsExpanded();
    const isSelected = row.getIsSelected();
    const isDisabled = getRowDisabled?.(row.original) ?? false;
    const clickable = !!onRowClick && !isDisabled;
    const isZebra = striped && typeof dataIndex === 'number' && dataIndex % 2 === 1;
    return (
      <Fragment key={row.id}>
        <TableRow
          data-index={dataIndex}
          data-state={isSelected ? 'selected' : undefined}
          data-disabled={isDisabled || undefined}
          role={clickable ? 'button' : undefined}
          tabIndex={clickable ? 0 : undefined}
          onClick={clickable ? () => onRowClick(row.original) : undefined}
          onKeyDown={
            clickable
              ? (e) => {
                  // Keys pressed on links, buttons or menu items inside the row (including portaled menus) bubble here.
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onRowClick(row.original);
                  }
                }
              : undefined
          }
          className={cn(
            'group',
            // Row separators. `TableBody`'s `[&_tr:last-child]:border-0` strips
            // the bottom edge off the final row so the body and the surrounding
            // container don't double up.
            'border-b border-neutral-100',
            // Override the primitive's `data-[state=selected]:bg-muted` with the
            // spec's accent. `!` ensures it wins over zebra and hover.
            'data-[state=selected]:!bg-action-primary-100',
            // Zebra striping + row hover. Use opaque equivalents so pinned cells can
            // match exactly — the primitive's hover:bg-muted/50 is semi-transparent,
            // which differs visually from the opaque group-hover on pinned cells.
            isZebra ? 'bg-neutral-50 hover:bg-neutral-100' : 'hover:bg-neutral-50',
            // Disabled rows: visually dim + non-interactive across all children.
            'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
            // Click affordance for `onRowClick` rows — pointer cursor + keyboard
            // focus ring. Both gated on !disabled via `clickable`.
            clickable && 'cursor-pointer focus-visible:ring-ring/50 focus-visible:ring-2 focus-visible:outline-none',
            classOverrides?.row,
            getRowClassName?.(row.original)
          )}
        >
          {row.getVisibleCells().map((cell) => {
            // Shrink-to-content columns (utility + action) intentionally fit
            // their content; clipping them defeats the purpose. Other columns
            // get `overflow-hidden text-ellipsis` so values wider than their
            // declared `size` truncate cleanly instead of bleeding past the cell.
            const shrinkToContent = shrinksToContent(cell.column);
            const isPinnedLeft = cell.column.getIsPinned() === 'left';
            const isPinnedRight = cell.column.getIsPinned() === 'right';
            const pinLeft = isPinnedLeft ? cell.column.getStart('left') : undefined;
            const pinRight = isPinnedRight ? cell.column.getAfter('right') : undefined;
            return (
              <TableCell
                key={cell.id}
                style={{
                  ...(shrinkToContent || enableColumnResizing ? undefined : { maxWidth: cell.column.getSize() }),
                  ...(pinLeft !== undefined ? { left: pinLeft } : undefined),
                  ...(pinRight !== undefined ? { right: pinRight } : undefined)
                }}
                className={cn(
                  'h-10',
                  // `px-3` matches the header (`TableHead` gets `px-3` below).
                  // Skipped for shrink-to-content columns (utility + actions)
                  // whose tight `w-px` sizing would be broken by horizontal padding.
                  !shrinkToContent && 'px-3 overflow-hidden text-ellipsis',
                  utilityColumnClass(cell.column.id),
                  alignClass(cell.column.columnDef.meta?.align),
                  // Action columns are right-aligned by convention — the icon
                  // buttons sit at the row's edge, away from the data they act on.
                  // `w-px whitespace-nowrap` makes the column shrink to content
                  // width under `table-auto`. We rely on `text-right` to position
                  // the inline-level action wrapper (DataTableInlineActions /
                  // DataTableActionsCell render `inline-flex` containers, so the
                  // cell's text-align applies). Using `display: flex` on the cell
                  // instead would let the action content overflow LEFT into the
                  // previous cell when the column shrinks below the content width.
                  cell.column.id === 'actions' && 'w-px whitespace-nowrap text-right',
                  (isPinnedLeft || isPinnedRight) && [
                    'sticky z-10',
                    // Opaque backgrounds required — bg-muted/50 would let
                    // horizontally-scrolled content bleed through the sticky cell.
                    // neutral-50 ≈ muted/50 over white; neutral-100 ≈ muted/50 over neutral-50.
                    // transition-colors matches the <tr>'s transition so the pinned cell
                    // doesn't jump to its hover color one frame ahead of the rest of the row.
                    'transition-colors',
                    isZebra ? 'bg-neutral-50 group-hover:bg-neutral-100' : 'bg-white group-hover:bg-neutral-50',
                    'group-data-[state=selected]:!bg-action-primary-100'
                  ],
                  classOverrides?.cell
                )}
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            );
          })}
          {fillerCell}
        </TableRow>
        {isExpanded ? (
          <TableRow data-expanded-for={row.id}>
            <TableCell colSpan={row.getVisibleCells().length + fillerColSpan} className='bg-muted/30'>
              <div className='motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-200'>
                {expandable.renderExpandedRow(row.original)}
              </div>
            </TableCell>
          </TableRow>
        ) : null}
      </Fragment>
    );
  };

  // Scroll container strategy:
  // - naturalHeight: keep default overflow-x-auto (no internal scroll, no sticky header)
  // - virtualized: outer div owns scroll; set overflow-visible on Table container so
  //   sticky top-0 on thead binds to the outer div, not the Table container
  //   (overflow-x-auto would promote overflow-y to auto, intercepting sticky)
  // - non-virtualized: Table container becomes the scroll owner (overflow-auto replaces
  //   overflow-x-auto); sticky thead binds here; outer div only provides h-full constraint
  const tableParentClass = naturalHeight
    ? 'bg-white'
    : virtualized
      ? 'bg-white overflow-visible'
      : 'bg-white flex-1 min-h-0 overflow-auto scrollbar-custom';

  const tableMarkup = (
    /**
     * `table-auto` (browser default) so columns shrink to their content when
     * cell values are short. Each `<TableHead>` and `<TableCell>` then caps
     * its growth with `maxWidth: column.getSize()` — combined with the body
     * cells' `overflow-hidden text-ellipsis`, long values truncate cleanly
     * instead of blowing the column out.
     */
    <Table
      parentClassname={tableParentClass}
      containerRef={virtualized ? undefined : tableContainerRef}
      // Resizing needs explicit widths, so fixed layout. `minWidth: 100%` keeps the
      // table full-width; the width-less actions (or filler) column absorbs the slack.
      className={cn(enableColumnResizing && 'table-fixed', classOverrides?.table)}
      style={enableColumnResizing ? { width: table.getTotalSize(), minWidth: '100%' } : undefined}
    >
      <TableHeader
        className={cn(
          '[&_tr]:border-neutral-100',
          !naturalHeight && '[&_tr]:bg-white [&_tr]:border-0 [&_tr]:transition-none',
          classOverrides?.header
        )}
      >
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className='group'>
            {headerGroup.headers.map((header) => {
              const canSort = header.column.getCanSort();
              const sortState = toSortState(header.column.getIsSorted());
              const align = header.column.columnDef.meta?.align;
              const isHeaderPinnedLeft = header.column.getIsPinned() === 'left';
              const isHeaderPinnedRight = header.column.getIsPinned() === 'right';
              const headerPinLeft = isHeaderPinnedLeft ? header.column.getStart('left') : undefined;
              const headerPinRight = isHeaderPinnedRight ? header.column.getAfter('right') : undefined;
              const isFirstRealCol = !!firstRealColumnId && header.column.id === firstRealColumnId;
              const isFirstRealPinned = firstColumnPinned;
              const pinToggle =
                isFirstRealCol && showPinToggle ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant='ghost'
                        size='icon-xs'
                        onClick={() => setFirstColumnPinned((pinned) => !pinned)}
                        className='ml-1 shrink-0'
                        aria-label={isFirstRealPinned ? 'Unpin first column' : 'Pin first column'}
                      >
                        {isFirstRealPinned ? (
                          <LockSimpleIcon size={14} aria-hidden='true' />
                        ) : (
                          <LockSimpleOpenIcon size={14} aria-hidden='true' />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{isFirstRealPinned ? 'Unpin first column' : 'Pin first column'}</TooltipContent>
                  </Tooltip>
                ) : null;
              const headerLabel = flexRender(header.column.columnDef.header, header.getContext());
              const sortButton = canSort ? (
                <button
                  type='button'
                  onClick={header.column.getToggleSortingHandler()}
                  className={cn(
                    'flex h-12 flex-1 min-w-0 cursor-pointer items-center gap-1.5 px-3 text-sm font-semibold transition-colors hover:bg-muted/50',
                    sortState === 'none' ? 'text-body-primary' : 'text-action-primary',
                    alignClass(align) ?? 'text-left',
                    alignFlexClass(align)
                  )}
                >
                  {enableColumnResizing ? <span className='truncate'>{headerLabel}</span> : headerLabel}
                  <DataTableSortIndicator state={sortState} />
                </button>
              ) : null;
              return (
                <TableHead
                  key={header.id}
                  aria-sort={canSort ? ARIA_SORT_BY_STATE[sortState] : undefined}
                  style={{
                    ...headerSizeStyle(
                      header.column.id,
                      // Resize mode keeps each header at exactly its column size, so the
                      // table's `getTotalSize()` width matches what's rendered.
                      header.getSize() + (pinToggle && !enableColumnResizing ? PIN_TOGGLE_WIDTH : 0),
                      enableColumnResizing
                    ),
                    ...(headerPinLeft !== undefined ? { left: headerPinLeft } : undefined),
                    ...(headerPinRight !== undefined ? { right: headerPinRight } : undefined)
                  }}
                  className={cn(
                    // Positioning context for the resize handle. Placed first so the
                    // default sticky header's `sticky` wins via tailwind-merge.
                    enableColumnResizing && 'relative',
                    'h-12 px-3 text-sm font-semibold text-body-primary',
                    alignClass(align),
                    canSort && 'p-0',
                    utilityColumnClass(header.column.id),
                    // Action columns shrink to body-cell content under
                    // table-auto. The header itself renders nothing, so we
                    // only need the sizing class.
                    header.column.id === 'actions' && !enableColumnResizing && 'w-px',
                    !naturalHeight && STICKY_HEADER_CELL,
                    (isHeaderPinnedLeft || isHeaderPinnedRight) && 'z-20'
                  )}
                >
                  {header.isPlaceholder ? null : (
                    <div className='flex h-12 items-center'>
                      {canSort ? (
                        multiSort ? (
                          <Tooltip delayDuration={700}>
                            <TooltipTrigger asChild>{sortButton}</TooltipTrigger>
                            <TooltipContent>Shift+click to sort by multiple columns</TooltipContent>
                          </Tooltip>
                        ) : (
                          sortButton
                        )
                      ) : (
                        <span
                          className={cn(
                            'flex-1 min-w-0 text-sm font-semibold text-body-primary',
                            enableColumnResizing && 'truncate'
                          )}
                        >
                          {headerLabel}
                        </span>
                      )}
                      {pinToggle}
                    </div>
                  )}
                  {header.column.getCanResize() ? <DataTableResizeHandle header={header} /> : null}
                </TableHead>
              );
            })}
            {showFillerColumn ? (
              <TableHead aria-hidden className={cn('p-0', !naturalHeight && STICKY_HEADER_CELL)} />
            ) : null}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody className={classOverrides?.body}>
        {isLoading ? (
          Array.from({ length: skeletonRowCount }, (_, i) => (
            <TableRow key={`__skeleton-${i}`} data-testid='data-table-skeleton-row'>
              {table.getVisibleLeafColumns().map((column) => (
                <TableCell key={column.id} className='h-10'>
                  <Skeleton className='h-4 rounded' style={{ width: column.columnDef.meta?.skeletonWidth ?? '60%' }} />
                </TableCell>
              ))}
              {fillerCell}
            </TableRow>
          ))
        ) : tableRows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={resolvedColumns.length + fillerColSpan} className='p-0'>
              {noResultsState ?? <DataTableEmptyState />}
            </TableCell>
          </TableRow>
        ) : virtualized ? (
          <>
            {paddingTop > 0 ? (
              <tr>
                <td style={{ height: paddingTop }} />
              </tr>
            ) : null}
            {virtualRows.map((virtualRow) => renderRow(tableRows[virtualRow.index], virtualRow.index))}
            {paddingBottom > 0 ? (
              <tr>
                <td style={{ height: paddingBottom }} />
              </tr>
            ) : null}
          </>
        ) : (
          tableRows.map((row, i) => renderRow(row, i))
        )}
      </TableBody>
    </Table>
  );

  return (
    /**
     * When virtualized, the outer container fills the consumer's height so the
     * scroll container below can size to the remaining flex space. Without
     * this, the scroll container's `flex-1 min-h-0` resolves to 0 and the
     * table expands to fit content (no internal scrolling, no IO trigger).
     */
    <div className={cn('flex flex-col gap-2', !naturalHeight && 'h-full min-h-0')}>
      <DataTableToolbar
        search={searchSlot}
        columnVisibility={visibilitySlot}
        toolbarActions={toolbarActions}
        className={classOverrides?.toolbar}
      />
      {virtualized ? (
        <div ref={scrollRef} className='relative min-h-0 flex-1 overflow-auto scrollbar-custom'>
          {tableMarkup}
          {virtualizedLoadMore?.hasMore ? (
            <div
              ref={sentinelRef}
              data-testid='data-table-loader-row'
              className='flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground'
            >
              <Spinner size='sm' />
              Loading more…
            </div>
          ) : null}
        </div>
      ) : (
        tableMarkup
      )}
      {pagination && !virtualizedLoadMore ? <DataTablePagination {...pagination} /> : null}
    </div>
  );
}

/**
 * React 18's `forwardRef` loses generic parameters in its public type, so we cast
 * the wrapped component back to a generic callable. The runtime is unchanged.
 */
export const DataTable = forwardRef(DataTableInner) as <TData>(
  props: DataTableProps<TData> & { ref?: ForwardedRef<TableInstance<TData>> }
) => ReturnType<typeof DataTableInner>;
