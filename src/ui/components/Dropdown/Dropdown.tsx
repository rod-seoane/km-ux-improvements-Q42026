import { useState, useRef, useEffect, useId } from 'react';
import { CaretDownIcon } from '@phosphor-icons/react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { cn } from '@@/lib/utils';
import { Popover } from '@@/ui/primitives/popover';
import { PopoverTrigger } from '@@/ui/primitives/popover';
import { PopoverContent } from '@@/ui/primitives/popover';
import { useFuzzySearch } from '@@/hooks/useFuzzySearch';
import { Spinner } from '@@/ui/components/Spinner';
import { useDropdownKeyboard } from './hooks/useDropdownKeyboard';
import { DropdownSearchInput } from './components/DropdownSearchInput';
import { DropdownList } from './components/DropdownList';
import { DropdownListEmptyState } from './components/DropdownListEmptyState';
import { DropdownListItem } from './components/DropdownListItem';
import type { DropdownProps, DropdownOption } from './types';

const FUSE_OPTIONS = { keys: ['label', 'value'] };
const VIRTUAL_THRESHOLD = 100;
const VIRTUAL_ITEM_HEIGHT = 32;

function isMultiple(
  props: DropdownProps
): props is Extract<DropdownProps, { multiple: true } | { variant: 'checkbox' }> {
  return props.variant === 'checkbox' || props.multiple === true;
}

/**
 * Unified dropdown select component.
 *
 * Supports single-select, multi-select (list style), and multi-select with
 * checkboxes via a discriminated union on `multiple` / `variant`. Add
 * `searchable` for fuzzy filtering. Large option lists (>100 items) are
 * automatically virtualised unless `virtual={false}` is set.
 */
export function Dropdown(props: DropdownProps) {
  const {
    options,
    placeholder = 'Select...',
    searchable = false,
    searchPlaceholder = 'Search...',
    noResultsMessage = 'No results',
    disabled = false,
    loading = false,
    className,
    size = 'regular',
    icon,
    label,
    renderTrigger,
    renderOption,
    triggerClassName,
    showCount = false,
    activeBorder = false
  } = props;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const filteredOptions = useFuzzySearch(options, query, FUSE_OPTIONS);

  function handleSelect(index: number) {
    const option = filteredOptions[index];
    if (!option || option.disabled) return;

    if (isMultiple(props)) {
      const current = props.value;
      const next = current.includes(option.value)
        ? current.filter((v) => v !== option.value)
        : [...current, option.value];
      props.onChange(next);
    } else {
      props.onChange(option.value);
      setOpen(false);
    }
  }

  const { activeIndex, setActiveIndex, handleKeyDown } = useDropdownKeyboard({
    itemCount: filteredOptions.length,
    onSelect: handleSelect,
    onClose: () => setOpen(false)
  });

  // Reset search when popover closes
  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
    }
  }, [open, setActiveIndex]);

  // Focus management when popover opens
  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        if (searchable && searchInputRef.current) {
          searchInputRef.current.focus();
        } else if (listRef.current) {
          listRef.current.focus();
        }
      });
    }
  }, [open, searchable]);

  // Debounce live region announcements so VoiceOver finishes reading
  // typed characters before hearing the result count.
  useEffect(() => {
    if (!open || !query) {
      setAnnouncement('');
      return;
    }
    const message =
      filteredOptions.length === 0
        ? `${noResultsMessage} for "${query}"`
        : `${filteredOptions.length} option${filteredOptions.length === 1 ? '' : 's'} available`;
    const timer = setTimeout(() => setAnnouncement(message), 300);
    return () => clearTimeout(timer);
  }, [open, query, filteredOptions.length, noResultsMessage]);

  function getTriggerLabel(): string {
    if (isMultiple(props)) {
      const { value } = props;
      if (value.length === 0) return placeholder;
      const first = options.find((o) => o.value === value[0]);
      if (value.length === 1) return first?.label ?? placeholder;
      return `${first?.label} +${value.length - 1}`;
    }
    if (props.value === null) return placeholder;
    const selected = options.find((o) => o.value === props.value);
    return selected?.label ?? placeholder;
  }

  function isSelected(option: DropdownOption): boolean {
    if (isMultiple(props)) return props.value.includes(option.value);
    return props.value === option.value;
  }

  const multi = isMultiple(props);
  const selectedCount = isMultiple(props) ? props.value.length : props.value ? 1 : 0;
  const baseId = useId();
  const labelId = `${baseId}-label`;
  const listboxId = `${baseId}-listbox`;
  const optionId = (index: number) => `${baseId}-option-${index}`;
  const activeDescendant = filteredOptions.length > 0 ? optionId(activeIndex) : undefined;
  const accessibleLabel = label ?? placeholder;
  const virtual = props.virtual !== false && filteredOptions.length > VIRTUAL_THRESHOLD;

  const virtualizer = useVirtualizer({
    count: filteredOptions.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => VIRTUAL_ITEM_HEIGHT,
    enabled: virtual
  });

  // Re-measure once the popover mounts and the list element exists
  useEffect(() => {
    if (virtual && open) {
      virtualizer.measure();
    }
  }, [virtual, open, virtualizer]);

  // Scroll the active item into view when navigating via keyboard
  useEffect(() => {
    if (virtual && open) {
      virtualizer.scrollToIndex(activeIndex, { align: 'auto' });
    }
  }, [activeIndex, virtual, open, virtualizer]);

  function renderListItems() {
    if (filteredOptions.length === 0) {
      return <DropdownListEmptyState message={noResultsMessage} />;
    }

    if (!virtual) {
      return filteredOptions.map((option, index) => (
        <DropdownListItem
          key={option.value}
          id={optionId(index)}
          option={option}
          selected={isSelected(option)}
          active={index === activeIndex}
          variant={props.variant === 'checkbox' ? 'checkbox' : 'list'}
          renderOption={renderOption}
          onMouseEnter={() => setActiveIndex(index)}
          onClick={() => {
            if (!option.disabled) handleSelect(index);
          }}
        />
      ));
    }

    // Find longest label to use as a width sizer — absolute-positioned
    // virtual items don't contribute to the container's intrinsic width.
    const longestLabel = filteredOptions.reduce(
      (longest, opt) => (opt.label.length > longest.length ? opt.label : longest),
      ''
    );

    return (
      <div className='relative w-full' style={{ height: virtualizer.getTotalSize() }}>
        <li
          aria-hidden
          className='pointer-events-none invisible flex h-0 items-center gap-3 overflow-hidden px-3 text-sm'
        >
          <span className='size-3 shrink-0' />
          <span>{longestLabel}</span>
        </li>
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const option = filteredOptions[virtualItem.index];
          return (
            <div
              key={option.value}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
              className='absolute left-0 top-0 w-full'
              style={{ transform: `translateY(${virtualItem.start}px)` }}
            >
              <DropdownListItem
                id={optionId(virtualItem.index)}
                option={option}
                selected={isSelected(option)}
                active={virtualItem.index === activeIndex}
                variant={props.variant === 'checkbox' ? 'checkbox' : 'list'}
                renderOption={renderOption}
                onMouseEnter={() => setActiveIndex(virtualItem.index)}
                onClick={() => {
                  if (!option.disabled) handleSelect(virtualItem.index);
                }}
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div data-slot='dropdown' className={cn('flex min-w-0 flex-1 flex-col gap-2', className)}>
      {label && (
        <span id={labelId} data-slot='dropdown-label' className='text-xs font-semibold text-body-primary'>
          {label}
        </span>
      )}
      <Popover open={open} onOpenChange={setOpen} modal>
        <PopoverTrigger asChild>
          <button
            data-slot='dropdown-trigger'
            type='button'
            disabled={disabled || loading}
            aria-haspopup='listbox'
            aria-expanded={open}
            aria-labelledby={label ? labelId : undefined}
            className={cn(
              'inline-flex w-full items-center border border-input bg-surface-section text-left text-neutral-400 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50',
              size === 'small' ? 'gap-2 rounded-sm px-2 py-1 text-[10px]' : 'gap-2 rounded-md p-2 text-sm!',
              activeBorder && selectedCount > 0 && 'border-action-primary-300',
              triggerClassName
            )}
          >
            {loading ? (
              <Spinner size='sm' />
            ) : renderTrigger ? (
              renderTrigger({
                open,
                selectedCount,
                disabled: disabled || loading,
                defaultLabel: getTriggerLabel()
              })
            ) : (
              <>
                {showCount && selectedCount > 0 && (
                  <span
                    aria-hidden='true'
                    className='inline-flex size-[18px] shrink-0 items-center justify-center rounded-full bg-action-primary px-1 text-[10px] font-semibold leading-none text-white'
                  >
                    {selectedCount}
                  </span>
                )}
                {icon && <span className='shrink-0'>{icon}</span>}
                <span className='truncate'>{showCount ? placeholder : getTriggerLabel()}</span>
                <CaretDownIcon
                  aria-hidden='true'
                  className={cn('ml-auto shrink-0', size === 'small' ? 'size-3' : 'size-[18px]')}
                />
              </>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          className={cn(
            'min-w-(--radix-popover-trigger-width) w-auto border-none p-0 shadow-md z-[9999]',
            searchable ? 'rounded-t-sm rounded-b-none' : 'rounded-none'
          )}
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {searchable && (
            <DropdownSearchInput
              searchInputRef={searchInputRef}
              placeholder={searchPlaceholder}
              value={query}
              onChange={setQuery}
              onKeyDown={handleKeyDown}
              activeDescendant={activeDescendant}
              listboxId={listboxId}
            />
          )}
          <DropdownList
            id={listboxId}
            ref={listRef}
            multi={multi}
            virtual={virtual}
            onKeyDown={handleKeyDown}
            aria-label={accessibleLabel}
            activeDescendant={searchable ? undefined : activeDescendant}
            tabIndex={searchable ? -1 : 0}
          >
            {renderListItems()}
          </DropdownList>
        </PopoverContent>
      </Popover>
      {searchable && (
        <div aria-live='polite' aria-atomic='true' className='sr-only'>
          {announcement}
        </div>
      )}
    </div>
  );
}
