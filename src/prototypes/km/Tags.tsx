import { useRef, useState } from 'react';
import { PlusCircleIcon, XCircleIcon, TagIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Badge } from '@@/ui/primitives/badge';
import { Popover } from '@@/ui/primitives/popover';
import { PopoverTrigger } from '@@/ui/primitives/popover';
import { PopoverContent } from '@@/ui/primitives/popover';
import { TagPickerListView } from '@@/modules/portal/knowledge-management/components/TagPickerListView';
import { filterTagPairs, sortTagPairs, tagPairId } from '@@/modules/portal/knowledge-management/utils/tagPairUtils';
import { SimpleDialog } from '@@/prototypes/km/components';
import { usePrototype } from '@@/prototypes/km/PrototypeContext';
import { cn } from '@@/lib/utils';
import { TableFilter } from '@@/ui/components/TableFilter/TableFilter';
const DEFAULTS = {
  Status: ['Active', 'Focus', 'Archived', 'Deprecated'],
  Audience: ['Internal', 'External', 'Customer'],
  Priority: ['Critical', 'High', 'Medium', 'Low']
};
export function TagChips({
  tags,
  onRemove,
  compact = false,
  card = false
}: {
  tags: Record<string, string>;
  onRemove?: (key: string) => void;
  compact?: boolean;
  card?: boolean;
}) {
  return (
    <div className='flex flex-wrap gap-2'>
      {Object.entries(tags).map(([key, value]) => (
        <Badge
          key={key}
          variant='outline'
          className={cn(
            'gap-1 border-transparent bg-action-primary-100 px-3 text-caption-read text-body-primary',
            compact && 'rounded-sm bg-info-100 px-2',
            card && 'h-auto min-h-5 max-w-full rounded-md px-3 whitespace-normal break-words'
          )}
        >
          {key}: {value}
          {onRemove && (
            <Button
              type='button'
              variant='ghost'
              size='icon-xs'
              className='size-3 min-w-3 p-0'
              aria-label={`Remove ${key}: ${value}`}
              onClick={() => onRemove(key)}
            >
              <XCircleIcon aria-hidden size={12} />
            </Button>
          )}
        </Badge>
      ))}
    </div>
  );
}
export function TagPicker({
  tags,
  onChange,
  disabled = false,
  label = 'Add tags',
  filter = false,
  searchField = false,
  showSelectionSummary = false
}: {
  tags: Record<string, string>;
  onChange: (tags: Record<string, string>) => void;
  disabled?: boolean;
  label?: string;
  filter?: boolean;
  searchField?: boolean;
  showSelectionSummary?: boolean;
}) {
  const { data } = usePrototype();
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const known = [
    ...Object.entries(DEFAULTS).flatMap(([key, values]) => values.map((value) => ({ key, value }))),
    ...data.articles.flatMap((article) => Object.entries(article.tags).map(([key, value]) => ({ key, value }))),
    ...data.bases.flatMap((base) => Object.entries(base.tags).map(([key, value]) => ({ key, value }))),
    ...Object.entries(tags).map(([key, value]) => ({ key, value }))
  ];
  const keyOrder = ['Status', 'Audience', 'Priority'];
  const rows = sortTagPairs(Array.from(new Map(known.map((tag) => [tagPairId(tag), tag])).values())).sort((a, b) => {
    const rank = (key: string) => (keyOrder.includes(key) ? keyOrder.indexOf(key) : 9);
    const group = rank(a.key) - rank(b.key) || (rank(a.key) === 9 ? a.key.localeCompare(b.key) : 0);
    if (group) return group;
    const values = DEFAULTS[a.key as keyof typeof DEFAULTS] as readonly string[] | undefined;
    return values ? values.indexOf(a.value) - values.indexOf(b.value) : a.value.localeCompare(b.value);
  });
  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          {searchField ? (
            <Button
              type='button'
              variant='secondary'
              disabled={disabled}
              className='h-9 w-full justify-between border-input bg-surface-section font-normal text-body-secondary data-[state=open]:border-ring'
              aria-label={label}
            >
              {label}
              <MagnifyingGlassIcon aria-hidden size={18} />
            </Button>
          ) : filter ? (
            <TableFilter
              label={label}
              showSelectionSummary={showSelectionSummary}
              active={Object.keys(tags).length > 0}
              count={Object.keys(tags).length}
              aria-label={`Filter ${label}`}
              disabled={disabled}
            />
          ) : (
            <Button
              type='button'
              variant={filter ? 'secondary' : 'ghost'}
              size={filter ? 'small' : 'xs'}
              disabled={disabled}
              className={filter ? 'w-full justify-between' : undefined}
            >
              <TagIcon aria-hidden />
              {label}
              {filter ? (
                <span className='ml-auto'>{Object.keys(tags).length || 'All'}</span>
              ) : (
                <PlusCircleIcon aria-hidden />
              )}
            </Button>
          )}
        </PopoverTrigger>
        <PopoverContent align='start' className='w-[304px] rounded-sm border-neutral-200 p-0 pt-3'>
          <TagPickerListView
            variant='compact'
            renderValueIndicator={(tag) => (
              <span
                aria-hidden='true'
                className={cn(
                  'size-2.5 shrink-0 rounded-full',
                  tag.key === 'Status'
                    ? 'bg-info-200'
                    : tag.key === 'Audience'
                      ? 'bg-warning-100'
                      : tag.value === 'High' || tag.value === 'Critical'
                        ? 'bg-error-100'
                        : 'bg-action-primary-100'
                )}
              />
            )}
            searchInputRef={inputRef}
            search={search}
            onSearchChange={setSearch}
            rows={filterTagPairs(rows, search)}
            isEmpty={false}
            emptyMessage='No tags available.'
            checkedIds={new Set(Object.entries(tags).map(([key, value]) => tagPairId({ key, value })))}
            onToggle={(id) => {
              const row = rows.find((tag) => tagPairId(tag) === id);
              if (!row) return;
              const next = { ...tags };
              if (next[row.key] === row.value) delete next[row.key];
              else next[row.key] = row.value;
              onChange(next);
            }}
            isPending={disabled}
            listAriaLabel='Tags grouped by key'
            checkboxIdPrefix={filter ? 'filter-tag' : 'article-tag'}
          />
          {!filter && (
            <div className='border-t p-2'>
              <Button type='button' variant='ghost' onClick={() => setAdding(true)}>
                <PlusCircleIcon aria-hidden />
                Create key:value tag
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
      {adding && (
        <SimpleDialog
          title='Add new tag'
          description='Each key can have one value per article or knowledge base.'
          initial={{ key: '', value: '' }}
          fields={[
            { name: 'key', label: 'Key', required: true },
            { name: 'value', label: 'Value', required: true }
          ]}
          onClose={() => setAdding(false)}
          action='Add tag'
          onSubmit={(values) => {
            onChange({ ...tags, [values.key.trim()]: values.value.trim() });
            setAdding(false);
          }}
        />
      )}
    </>
  );
}

/** Compact table summary keeps every tag available to keyboard and pointer users. */
export function TagSummary({
  tags,
  name,
  typography = 'caption'
}: {
  tags: Record<string, string>;
  name: string;
  typography?: 'caption' | 'body';
}) {
  const entries = Object.entries(tags);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='ghost'
          size={typography === 'body' ? null : 'xs'}
          className={cn(
            'max-w-full justify-start truncate px-0',
            typography === 'body' ? 'h-6 rounded-sm text-sm font-normal' : 'font-semibold'
          )}
          aria-label={`View tags for ${name}`}
        >
          {entries[0] ? `${entries[0][0]}: ${entries[0][1]}` : 'No tags'}
          {entries.length > 1 && ` + ${entries.length - 1} more`}
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-72'>
        <TagChips tags={tags} compact />
      </PopoverContent>
    </Popover>
  );
}
