import { forwardRef } from 'react';

import { cn } from '@@/lib/utils';

interface DropdownListProps {
  id?: string;
  multi: boolean;
  children: React.ReactNode;
  onKeyDown: (e: React.KeyboardEvent<HTMLUListElement>) => void;
  'aria-label'?: string;
  activeDescendant?: string;
  tabIndex?: number;
  /** When true, the list is virtualised and children handle their own height. */
  virtual?: boolean;
}

export const DropdownList = forwardRef<HTMLUListElement, DropdownListProps>(
  ({ id, multi, children, onKeyDown, 'aria-label': ariaLabel, activeDescendant, tabIndex = 0, virtual }, ref) => (
    <ul
      data-slot='dropdown-list'
      id={id}
      ref={ref}
      role='listbox'
      aria-label={ariaLabel}
      aria-multiselectable={multi || undefined}
      aria-activedescendant={activeDescendant}
      tabIndex={tabIndex}
      className={cn(
        'overflow-y-auto overflow-x-hidden outline-none scrollbar-custom',
        virtual ? 'max-h-[200px]' : 'max-h-60'
      )}
      onKeyDown={onKeyDown}
    >
      {children}
    </ul>
  )
);
DropdownList.displayName = 'DropdownList';
