import { GhostIcon, ArrowClockwiseIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives';

interface DataTableSearchEmptyStateProps {
  query: string;
  onReset: () => void;
}

/**
 * Empty state shown inside a data table when a keyword search returns no rows.
 *
 * Names the query and offers a reset action that clears the search (and any
 * active filters). Render this as the table's `noResultsState` only when a
 * query/filter is active — fall back to neutral text for a genuinely empty
 * dataset so the table never reads "No results for ''".
 */
export function DataTableSearchEmptyState({ query, onReset }: DataTableSearchEmptyStateProps) {
  return (
    <div className='flex flex-col items-center justify-center gap-4 py-4'>
      <GhostIcon size={48} className='text-info-400' aria-hidden='true' />
      <div className='flex flex-col items-center gap-2'>
        <p className='text-base font-semibold text-info-400'>No results for "{query}"</p>
        <p className='text-sm text-body-primary'>Try adjusting your filters or your query and trying again.</p>
        <Button type='button' size='small' onClick={onReset}>
          <ArrowClockwiseIcon aria-hidden='true' />
          Reset Search &amp; Filter
        </Button>
      </div>
    </div>
  );
}
