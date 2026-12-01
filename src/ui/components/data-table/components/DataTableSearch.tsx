import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';

import { Input } from '@@/ui/primitives/input';

export type DataTableSearchProps = {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  debounceMs?: number;
};

export function DataTableSearch({ value, onChange, placeholder = 'Search…', debounceMs = 200 }: DataTableSearchProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (draft === value) return;
    const t = setTimeout(() => onChange(draft), debounceMs);
    return () => clearTimeout(t);
  }, [draft, debounceMs, onChange, value]);

  return (
    <div className='relative min-w-90'>
      <MagnifyingGlassIcon size={16} aria-hidden className='absolute top-1/2 left-2 -translate-y-1/2 opacity-60' />
      <Input
        type='search'
        role='searchbox'
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder}
        className='pl-8'
      />
    </div>
  );
}
