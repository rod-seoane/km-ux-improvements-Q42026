import { MagnifyingGlassIcon } from '@phosphor-icons/react';

interface DropdownSearchInputProps {
  searchInputRef: React.Ref<HTMLInputElement>;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  activeDescendant?: string;
  listboxId?: string;
}

export function DropdownSearchInput({
  searchInputRef,
  placeholder,
  value,
  onChange,
  onKeyDown,
  activeDescendant,
  listboxId
}: DropdownSearchInputProps) {
  return (
    <div className='flex items-center gap-3 border-b-[0.5px] border-border-active-secondary p-2 rounded-t-sm'>
      <MagnifyingGlassIcon aria-hidden='true' className='size-3 shrink-0 text-neutral-400' />
      <input
        data-slot='dropdown-search'
        ref={searchInputRef}
        role='combobox'
        aria-label='Search options'
        aria-autocomplete='list'
        aria-expanded={true}
        aria-controls={listboxId}
        aria-activedescendant={activeDescendant}
        className='w-full min-w-0 bg-transparent text-sm leading-5 text-neutral-500 outline-none placeholder:text-neutral-400'
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
