import { CheckIcon } from '@phosphor-icons/react';

import { cn } from '@@/lib/utils';
import { Checkbox } from '@@/ui/primitives/checkbox';
import type { DropdownOption, DropdownOptionState } from '../types';

interface DropdownListItemProps {
  id?: string;
  option: DropdownOption;
  selected: boolean;
  active: boolean;
  variant?: 'list' | 'checkbox';
  renderOption?: (option: DropdownOption, state: DropdownOptionState) => React.ReactNode;
  onMouseEnter: () => void;
  onClick: () => void;
}

export function DropdownListItem({
  id,
  option,
  selected,
  active,
  variant = 'list',
  renderOption,
  onMouseEnter,
  onClick
}: DropdownListItemProps) {
  return (
    <li
      id={id}
      data-slot='dropdown-item'
      role='option'
      aria-selected={selected}
      aria-disabled={option.disabled || undefined}
      data-active={active || undefined}
      className={cn(
        'flex cursor-pointer items-center px-3 py-2 text-sm leading-5 text-neutral-500',
        variant === 'checkbox' ? 'justify-between gap-2' : 'gap-3',
        (active || selected) && 'bg-surface-action-secondary',
        option.disabled && 'cursor-not-allowed opacity-50',
        !option.disabled && !active && !selected && 'hover:bg-surface-action-secondary'
      )}
      onMouseEnter={onMouseEnter}
      onClick={onClick}
    >
      {renderOption ? (
        renderOption(option, { selected, active })
      ) : variant === 'checkbox' ? (
        <div className='flex items-center gap-2 min-w-0'>
          <Checkbox checked={selected} size='small' tabIndex={-1} aria-hidden />
          <div className='min-w-0'>
            <span className='block truncate'>{option.label}</span>
            {option.description && <span className='block text-xs text-neutral-400'>{option.description}</span>}
          </div>
        </div>
      ) : (
        <>
          <div className='min-w-0 flex-1'>
            <span className='block truncate'>{option.label}</span>
            {option.description && <span className='block text-xs text-neutral-400'>{option.description}</span>}
          </div>
          <span className='size-3 shrink-0' aria-hidden='true'>
            {selected && <CheckIcon data-testid='check-icon' className='size-3' />}
          </span>
        </>
      )}
    </li>
  );
}
