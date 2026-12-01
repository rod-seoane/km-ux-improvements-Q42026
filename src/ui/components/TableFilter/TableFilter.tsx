import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { FunnelSimpleIcon, SelectionAllIcon } from '@phosphor-icons/react';
import { cn } from '@@/lib/utils';
import { Button } from '@@/ui/primitives/button';

export interface TableFilterProps extends Omit<ComponentPropsWithoutRef<'button'>, 'children'> {
  /** Filter label. */
  label: string;
  /** Applied state: action-coloured border plus the count badge when `count` is set. */
  active?: boolean;
  /** Number of values applied under this filter. Shown only while active. */
  count?: number;
  /** 36px rows (Figma "Collapsible Filters") or the 40px standalone pull. */
  size?: 'compact' | 'regular';
  /** Show the All/applied summary used by horizontal filter bars. */
  showSelectionSummary?: boolean;
}

/**
 * Filter row for a filter rail (Figma "Table Filter", DS node 71-16179; used in
 * mock 6746:147292 › Filters Container): label on the left, funnel on the
 * right, 8px radius, light border that turns action-coloured when applied.
 *
 * Forwards its ref and button props so it can be the trigger of a popover
 * (`<PopoverTrigger asChild><TableFilter … /></PopoverTrigger>`).
 */
export const TableFilter = forwardRef<HTMLButtonElement, TableFilterProps>(function TableFilter(
  {
    label,
    active = false,
    count,
    size = 'compact',
    showSelectionSummary = false,
    className,
    type = 'button',
    ...props
  },
  ref
) {
  return (
    <Button
      ref={ref}
      type={type}
      aria-pressed={active}
      {...props}
      variant={null}
      size={null}
      fullWidth
      className={cn(
        'flex w-full items-center justify-start gap-2 rounded-md border bg-surface-section p-2 text-left transition-colors cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        size === 'compact' ? 'h-9' : 'h-10',
        active ? 'border-border-active-primary' : 'border-neutral-100 hover:border-neutral-200',
        className
      )}
    >
      {active && count != null && count > 0 && (
        <span
          aria-hidden='true'
          className='flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-border-active-primary bg-action-primary px-1 text-caption-read font-semibold text-body-on-dark'
        >
          {count}
        </span>
      )}
      <span className='min-w-0 flex-1 truncate text-sm font-semibold tracking-[0.24px] text-neutral-600'>{label}</span>
      {showSelectionSummary && (
        <span className='flex shrink-0 items-center gap-2 text-xs font-semibold text-action-primary'>
          <SelectionAllIcon aria-hidden size={16} />
          {active && count ? `${count} selected` : 'All'}
        </span>
      )}
      <FunnelSimpleIcon size={16} className='shrink-0 text-neutral-600' aria-hidden='true' />
    </Button>
  );
});

export default TableFilter;
