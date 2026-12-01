import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';

import { cn } from '@@/lib/utils';
import { Button } from '@@/ui/primitives/button';
import { Select } from '@@/ui/primitives/select';
import { SelectContent } from '@@/ui/primitives/select';
import { SelectItem } from '@@/ui/primitives/select';
import { SelectTrigger } from '@@/ui/primitives/select';
import { SelectValue } from '@@/ui/primitives/select';

export type OffsetPaginationProps = {
  mode: 'offset';
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  /**
   * When true, the current page button shows a spinner overlay (and gets
   * `aria-busy="true"` via the Button primitive). Wire this up to a
   * `isFetching`-style flag from your data layer so the user sees that the
   * page change is in flight while the previous page's rows stay visible.
   */
  isLoading?: boolean;
};

export type LoadMorePaginationProps = {
  mode: 'loadMore';
  hasMore: boolean;
  isLoadingMore?: boolean;
  onLoadMore: () => void;
};

export type DataTablePaginationProps = OffsetPaginationProps | LoadMorePaginationProps;

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/**
 * Build the list of page numbers (and ellipses) to render given the current
 * page and total. Rules per spec:
 *
 *   - Datasets with ≤ 7 pages render every page.
 *   - Otherwise: always show first and last, plus current ± 1 adjacent.
 *   - When exactly one page would be hidden between two shown pages, render
 *     it explicitly instead of an ellipsis (the ellipsis only appears when
 *     more than one page is hidden).
 */
function getPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const candidates = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = Array.from(candidates)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const result: (number | 'ellipsis')[] = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0) {
      const gap = sorted[i] - sorted[i - 1];
      if (gap === 2) {
        // Single page hidden — show it instead of an ellipsis.
        result.push(sorted[i - 1] + 1);
      } else if (gap > 2) {
        result.push('ellipsis');
      }
    }
    result.push(sorted[i]);
  }
  return result;
}

const PAGE_BUTTON_BASE = 'h-8 min-w-8 px-2 text-sm';

export function DataTablePagination(props: DataTablePaginationProps) {
  if (props.mode === 'loadMore') {
    if (!props.hasMore) return null;
    return (
      <div className='flex items-center justify-center py-2'>
        <Button variant='plain' size='small' isLoading={props.isLoadingMore} onClick={props.onLoadMore}>
          Load more
        </Button>
      </div>
    );
  }

  const { page, pageSize, total, onPageChange, onPageSizeChange, pageSizeOptions, isLoading } = props;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const canPrev = page > 1;
  const canNext = page < totalPages;
  const sizeOptions = pageSizeOptions ?? DEFAULT_PAGE_SIZE_OPTIONS;
  const pages = getPageList(page, totalPages);

  return (
    <div className='flex items-center gap-3 py-2'>
      <nav aria-label='Pagination' className='flex items-center gap-1'>
        <Button
          variant='plain'
          size='small'
          className='size-8 p-0'
          aria-label='Previous page'
          aria-disabled={!canPrev || undefined}
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
        >
          <CaretLeftIcon size={16} aria-hidden />
        </Button>
        {pages.map((p, i) =>
          p === 'ellipsis' ? (
            <span
              key={`ellipsis-${i}`}
              aria-hidden
              className={cn(PAGE_BUTTON_BASE, 'inline-flex items-center justify-center text-muted-foreground')}
            >
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === page ? 'primary' : 'plain'}
              size='small'
              className={cn(PAGE_BUTTON_BASE, 'p-0')}
              aria-label={`Page ${p}`}
              aria-current={p === page ? 'page' : undefined}
              isLoading={p === page && isLoading}
              onClick={() => onPageChange(p)}
            >
              {p}
            </Button>
          )
        )}
        <Button
          variant='plain'
          size='small'
          className='size-8 p-0'
          aria-label='Next page'
          aria-disabled={!canNext || undefined}
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
        >
          <CaretRightIcon size={16} aria-hidden />
        </Button>
      </nav>
      {onPageSizeChange ? (
        <div className='flex items-center gap-2 text-sm'>
          <span className='text-muted-foreground'>Rows per page</span>
          <Select value={String(pageSize)} onValueChange={(v) => onPageSizeChange(Number(v))}>
            <SelectTrigger size='sm' className='w-20'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
      {/* Polite live region announces page changes for screen readers. */}
      <span className='sr-only' aria-live='polite'>
        Page {page} of {totalPages}
      </span>
    </div>
  );
}
