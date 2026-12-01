import { ReactNode } from 'react';
import { cn } from '@@/lib/utils';

export interface DataCardProps {
  /** 16px icon rendered inside the 24px tinted square (Figma "Metric Tile Icons"). */
  icon: ReactNode;
  /** Muted caption on the top right, e.g. "Assigned to 4 TDGs". */
  caption?: ReactNode;
  label: string;
  info?: ReactNode;
  value: ReactNode;
  /** Optional control on the bottom right (the mock's "Assign" button). */
  action?: ReactNode;
  tone?: 'default' | 'error';
  className?: string;
}

/**
 * Figma "Metric Tile" (reviewed mock 7291:120638): 172×96, 8px radius, 8px
 * padding, icon + caption on top, 10/16 semibold label over an 18/24 value.
 * The `error` tone is the red "Unassigned Agents" card (8/12 padding, 20/28 value).
 */
export const DataCard = ({ icon, caption, label, info, value, action, tone = 'default', className }: DataCardProps) => {
  const isError = tone === 'error';
  return (
    <div
      className={cn(
        'flex h-24 w-[172px] shrink-0 flex-col justify-between rounded-md border border-neutral-200',
        isError ? 'bg-error-400 px-3 py-2 text-neutral-100' : 'bg-surface-section p-2 text-body-primary',
        className
      )}
    >
      <div className='flex items-start justify-between gap-2'>
        <span
          aria-hidden='true'
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-sm [&_svg]:size-4',
            isError ? 'bg-surface-section text-error-400' : 'bg-action-primary text-body-on-dark'
          )}
        >
          {icon}
        </span>
        {caption && <span className='text-xs leading-4 text-neutral-400'>{caption}</span>}
      </div>
      <div className='flex flex-col gap-1'>
        <span className='flex min-w-0 items-center gap-1 text-xs leading-4 font-semibold'>
          <span className='truncate'>{label}</span>
          {info}
        </span>
        <div className='flex items-end justify-between gap-2'>
          <span className={cn('truncate', isError ? 'text-h4' : 'text-h5')}>{value}</span>
          {action}
        </div>
      </div>
    </div>
  );
};

export default DataCard;
