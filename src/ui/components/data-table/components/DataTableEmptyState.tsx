import { MagnifyingGlassIcon } from '@phosphor-icons/react';

export function DataTableEmptyState() {
  return (
    <div className='flex flex-col items-center justify-center gap-1 py-8 text-muted-foreground'>
      <MagnifyingGlassIcon size={24} aria-hidden />
      <p className='text-sm font-medium'>No matching results</p>
      <p className='text-xs'>Try adjusting your search or filters.</p>
    </div>
  );
}
