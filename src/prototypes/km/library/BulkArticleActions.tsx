import { StackPlusIcon, StackMinusIcon, TrashIcon, XCircleIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
export function BulkArticleActions({
  count,
  onAction,
  onClear
}: {
  count: number;
  onAction: (action: 'add' | 'remove' | 'delete') => void;
  onClear: () => void;
}) {
  if (!count) return null;
  return (
    <div
      role='toolbar'
      aria-label='Bulk article actions'
      className='flex min-h-9 min-w-0 flex-1 flex-wrap items-center gap-2 rounded-sm border border-neutral-200 bg-action-primary-100 px-3 py-1'
    >
      <strong className='whitespace-nowrap text-sm'>Bulk Actions: [{count}]</strong>
      <Button variant='ghost' size='xs' onClick={() => onAction('add')}>
        <StackPlusIcon aria-hidden />
        Add Tags
      </Button>
      <Button variant='ghost' size='xs' onClick={() => onAction('remove')}>
        <StackMinusIcon aria-hidden />
        Remove Tags
      </Button>
      <Button variant='ghost' size='xs' onClick={() => onAction('delete')}>
        <TrashIcon aria-hidden />
        Delete
      </Button>
      <Button variant='ghost' size='xs' className='ml-auto' onClick={onClear}>
        <XCircleIcon aria-hidden />
        Clear Selection
      </Button>
    </div>
  );
}
