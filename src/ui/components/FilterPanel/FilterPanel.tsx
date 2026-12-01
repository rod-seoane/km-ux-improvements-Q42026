import React from 'react';
import { FunnelIcon, XCircleIcon } from '@phosphor-icons/react';

import { cn } from '@@/lib/utils';
import { Button } from '@@/ui/primitives/button';
import { useFilterPanel } from './useFilterPanel';

export interface FilterPanelProps {
  /** Filter controls rendered in the expanded panel (e.g. a checkbox <Dropdown>). */
  children: React.ReactNode;
  /** Total active filters; drives the count badge and the Clear Filters enabled state. */
  activeFilterCount?: number;
  /** Clears all filters. When omitted, the Clear Filters action is not rendered. */
  onClearFilters?: () => void;
  /** Header label. */
  title?: string;
  toggleIcon?: React.ReactNode;
  /** localStorage key for persisted collapse state (uncontrolled mode). */
  storageKey?: string;
  /** Default open state in uncontrolled mode. */
  defaultOpen?: boolean;
  /** Controlled open state. Takes precedence over storageKey/defaultOpen when provided. */
  isOpen?: boolean;
  /** Controlled open change handler. */
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * Collapsible filter rail. Pure container: owns layout, collapse/expand,
 * persistence, and the header (title + Clear Filters). The filter controls
 * themselves are passed in as `children`, so the panel is decoupled from any
 * specific filter implementation.
 *
 * Collapsed: a ~48px rail with the Sliders toggle.
 * Expanded: a 282px panel (250px content + 16px padding, Figma mock 6746:147292 ›
 * Filters Container) with a header and the children stacked below.
 * Either way, the toggle carries a badge with the number of active filters.
 *
 * Children stay mounted while collapsed (hidden, not unmounted) so filter controls that
 * keep their own selection state, like the rail FilterDropdown, still show what is applied
 * when the panel reopens.
 */
export function FilterPanel({
  children,
  activeFilterCount = 0,
  onClearFilters,
  title = 'Filters',
  toggleIcon,
  storageKey,
  defaultOpen = true,
  isOpen,
  onOpenChange,
  className
}: FilterPanelProps) {
  const persisted = useFilterPanel(storageKey, defaultOpen);
  const isControlled = isOpen !== undefined;
  const open = isControlled ? isOpen : persisted.isOpen;

  const toggle = () => {
    if (isControlled) {
      onOpenChange?.(!open);
    } else {
      persisted.toggle();
    }
  };

  const toggleButton = (
    <Button
      type='button'
      variant='secondary'
      size='icon-xs'
      onClick={toggle}
      aria-label={`${open ? 'Hide filters' : 'Show filters'}${
        activeFilterCount > 0 ? `, ${activeFilterCount} applied` : ''
      }`}
      aria-expanded={open}
      className='relative shrink-0'
    >
      {toggleIcon ?? <FunnelIcon aria-hidden='true' />}
      {activeFilterCount > 0 && (
        <span
          aria-hidden='true'
          className='absolute -right-1.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-action-primary px-1 text-[10px] font-semibold leading-none text-white'
        >
          {activeFilterCount}
        </span>
      )}
    </Button>
  );

  return (
    <section
      aria-label={title}
      data-state={open ? 'open' : 'closed'}
      className={cn(
        'flex shrink-0 flex-col border-r border-neutral-100 bg-white transition-[width] duration-200 ease-in-out',
        open ? 'w-[282px] gap-4 p-4' : 'w-12 items-center pt-4',
        className
      )}
    >
      {open ? (
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            {toggleButton}
            <h3 className='my-0! text-h5 font-normal text-body-primary'>{title}</h3>
          </div>
          {onClearFilters && (
            <Button type='button' variant='ghost' size='xs' onClick={onClearFilters} disabled={activeFilterCount === 0}>
              <XCircleIcon aria-hidden='true' />
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        toggleButton
      )}
      <div hidden={!open} className={open ? 'flex flex-col gap-4' : 'hidden'}>
        {children}
      </div>
    </section>
  );
}

export default FilterPanel;
