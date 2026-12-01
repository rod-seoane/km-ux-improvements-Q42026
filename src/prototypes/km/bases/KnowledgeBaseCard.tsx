import { Link } from 'react-router-dom';
import { ArrowsClockwiseIcon, CloudCheckIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Popover } from '@@/ui/primitives/popover';
import { PopoverTrigger } from '@@/ui/primitives/popover';
import { PopoverContent } from '@@/ui/primitives/popover';
import { TagChips } from '@@/prototypes/km/Tags';
import { url } from '@@/prototypes/km/PrototypeContext';
import { Surface, StateChip, SyncSummary, baseSync, actionText } from '@@/prototypes/km/shared';
import {
  formatBytes,
  pendingRequests,
  timestamp,
  type KnowledgeBase,
  type PrototypeState
} from '@@/prototypes/km/model';
import { baseInventory, baseStatus } from '@@/prototypes/km/bases/utils';

export function KnowledgeBaseCard({ base, data }: { base: KnowledgeBase; data: PrototypeState }) {
  const inventory = baseInventory(data, base);
  const pending = pendingRequests(data, base.id).length;
  const latest = baseSync(data, base);
  return (
    <Surface className='min-w-0 transition-colors hover:bg-action-primary-100/50 focus-within:bg-action-primary-100/50'>
      <article aria-label={base.name} className='flex min-h-[184px] min-w-0 flex-col gap-6 p-3'>
        <div className='flex min-w-0 flex-wrap items-start justify-between gap-2'>
          <div className='min-w-0 flex-1 basis-40'>
            <h3 className='break-words text-sm font-semibold'>
              <Link className={actionText} to={url(`/knowledge-bases/${base.id}`)}>
                {base.name}
              </Link>
            </h3>
            <p className='mt-1 break-words text-xs text-body-secondary'>{base.description}</p>
            {pending > 0 && <p className='mt-3 text-xs text-body-secondary'>{pending} pending change request(s)</p>}
            {Boolean(latest?.failures?.length) && (
              <Link
                className='mt-2 block text-xs text-error-600 hover:underline'
                title={latest?.failures?.join(' ')}
                to={url(`/activity?kb=${base.id}&job=${latest?.id}`)}
              >
                View failure details
              </Link>
            )}
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant='ghost'
                size='xs'
                className='h-auto shrink-0 rounded-lg p-0'
                aria-label={`View sync status for ${base.name}`}
              >
                <StateChip card value={baseStatus(data, base)} />
              </Button>
            </PopoverTrigger>
            <PopoverContent align='end'>
              <SyncSummary base={base} />
            </PopoverContent>
          </Popover>
        </div>
        <div className='min-h-9 space-y-1'>
          <p className='text-caption-read font-semibold uppercase'>Tags</p>
          <TagChips tags={base.tags} compact card />
          {!Object.keys(base.tags).length && <p className='text-xs text-body-secondary'>No tags</p>}
        </div>
        <div className='mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-neutral-300 pt-4 text-caption-read text-body-secondary'>
          <span className='flex min-w-0 items-center gap-1'>
            <CloudCheckIcon size={16} aria-hidden className='shrink-0 text-body-primary' />
            <span>
              <strong className='font-semibold text-body-primary'>Storage:</strong> {inventory.count.toLocaleString()}{' '}
              Articles | {formatBytes(inventory.bytes)}
            </span>
          </span>
          <span className='flex items-center gap-1' title={`Last modified: ${timestamp(inventory.updated)}`}>
            <ArrowsClockwiseIcon size={16} aria-hidden className='shrink-0 text-body-primary' />
            <strong className='font-semibold text-body-primary'>Updated</strong>{' '}
            {timestamp(inventory.updated).split(',')[0]}
          </span>
        </div>
      </article>
    </Surface>
  );
}
