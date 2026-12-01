import React, { useId, useMemo } from 'react';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Checkbox } from '@@/ui/primitives/checkbox';
import { Input } from '@@/ui/primitives/input';
import { cn } from '@@/lib/utils';
import { tagPairId, type TagPair } from '../utils/tagPairUtils';

export interface TagPickerListViewProps {
  searchInputRef: React.MutableRefObject<HTMLInputElement | null>;
  search: string;
  onSearchChange: (v: string) => void;
  /** Pre-filtered rows to display. Expected to be sorted by (key, value). */
  rows: TagPair[];
  /** True when the source list is empty (different copy from "no search match"). */
  isEmpty: boolean;
  emptyMessage: string;
  checkedIds: Set<string>;
  onToggle: (id: string) => void;
  isPending: boolean;
  listAriaLabel: string;
  /** Used to build a unique DOM id per checkbox row, e.g. "assign-tag" / "remove-tag". */
  checkboxIdPrefix: string;
  /** Compact rows match the grouped tag selector used in article details. */
  variant?: 'default' | 'compact';
  renderValueIndicator?: (tag: TagPair) => React.ReactNode;
}

interface KeyGroup {
  key: string;
  rows: TagPair[];
}

/** Bucket consecutive rows that share a key. Assumes input is sorted by (key, value). */
const groupRowsByKey = (rows: TagPair[]): KeyGroup[] => {
  const groups: KeyGroup[] = [];
  for (const row of rows) {
    const last = groups[groups.length - 1];
    if (last && last.key === row.key) {
      last.rows.push(row);
      continue;
    }
    groups.push({ key: row.key, rows: [row] });
  }
  return groups;
};

/** Search input + grouped checkbox list. Shared between AssignTagDropdown and RemoveTagDropdown. */
export const TagPickerListView: React.FC<TagPickerListViewProps> = ({
  searchInputRef,
  search,
  onSearchChange,
  rows,
  isEmpty,
  emptyMessage,
  checkedIds,
  onToggle,
  isPending,
  listAriaLabel,
  checkboxIdPrefix,
  variant = 'default',
  renderValueIndicator
}) => {
  const groups = useMemo(() => groupRowsByKey(rows), [rows]);
  const headingIdBase = useId();

  return (
    <>
      <div className='px-4 pb-3'>
        <div className='relative'>
          <MagnifyingGlassIcon
            aria-hidden='true'
            className='absolute left-2 top-1/2 size-4 -translate-y-1/2 text-body-secondary'
          />
          <Input
            ref={searchInputRef}
            type='search'
            placeholder='Search tags'
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className='pl-8'
            disabled={isPending || isEmpty}
            aria-label='Search tags'
          />
        </div>
      </div>

      <div
        className={cn('min-h-0 overflow-y-auto', variant === 'compact' ? 'max-h-[420px]' : 'max-h-72 px-2 pb-2')}
        role='group'
        aria-label={listAriaLabel}
      >
        {isEmpty ? (
          <p className='px-2 py-6 text-center text-xs text-body-secondary'>{emptyMessage}</p>
        ) : groups.length === 0 ? (
          <p className='px-2 py-6 text-center text-xs text-body-secondary'>No tags match your search.</p>
        ) : (
          <div className={cn('flex flex-col', variant !== 'compact' && 'gap-2')}>
            {groups.map((group, groupIdx) => {
              const headingId = `${headingIdBase}-${groupIdx}`;
              return (
                <section key={group.key} role='group' aria-labelledby={headingId}>
                  <div className={cn('px-2 pb-1 pt-1.5', variant === 'compact' && 'border-b border-neutral-200 py-1')}>
                    <span
                      id={headingId}
                      className='block truncate text-[11px] font-semibold uppercase tracking-wide text-body-secondary'
                    >
                      {group.key}
                    </span>
                  </div>
                  <ul className={cn('flex flex-col', variant !== 'compact' && 'gap-0.5')}>
                    {group.rows.map((t) => {
                      const id = tagPairId(t);
                      const checkboxId = `${checkboxIdPrefix}-${id}`;
                      const checked = checkedIds.has(id);
                      return (
                        <li key={id}>
                          <div
                            className={cn(
                              'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs',
                              'hover:bg-neutral-100',
                              checked && 'bg-action-primary-50',
                              variant === 'compact' && 'h-8 rounded-none border-b border-neutral-200 px-3 py-0 text-sm'
                            )}
                          >
                            <Checkbox
                              id={checkboxId}
                              checked={checked}
                              onCheckedChange={() => onToggle(id)}
                              disabled={isPending}
                            />
                            {renderValueIndicator?.(t)}
                            <label htmlFor={checkboxId} className='flex-1 cursor-pointer truncate text-body-primary'>
                              {t.value}
                            </label>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default TagPickerListView;
