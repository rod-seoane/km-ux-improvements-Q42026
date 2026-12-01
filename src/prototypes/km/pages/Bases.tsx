import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { PlusIcon, WarningCircleIcon, CaretDownIcon, PlugsConnectedIcon } from '@phosphor-icons/react';
import { getCoreRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { DataTable, type ColumnDef } from '@@/ui/components/data-table';
import { Button } from '@@/ui/primitives/button';
import { Progress } from '@@/ui/primitives/progress';
import { cn } from '@@/lib/utils';

import { usePrototype, url } from '@@/prototypes/km/PrototypeContext';
import {
  Page,
  Surface,
  Search,
  ViewSwitch,
  StateChip,
  SyncButton,
  Empty,
  baseSync,
  actionText
} from '@@/prototypes/km/shared';
import { TagPicker, TagSummary } from '@@/prototypes/km/Tags';
import { KnowledgeBaseCard } from '@@/prototypes/km/bases/KnowledgeBaseCard';
import { baseInventory, baseStatus } from '@@/prototypes/km/bases/utils';
import { ArticleDashboard } from '@@/prototypes/km/library/ArticleDashboard';
import { DropdownMenu } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuTrigger } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuContent } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuItem } from '@@/ui/primitives/dropdown-menu';
import { RailFilter } from '@@/prototypes/km/Filters';
import { SimpleDialog } from '@@/prototypes/km/components';
import { pendingRequests, formatBytes, timestamp, id, now, type KnowledgeBase } from '@@/prototypes/km/model';
export function Bases() {
  const { data, setData, admin, failedBase, setFailedBase, notify, mode, baseListContext, setBaseListContext } =
    usePrototype();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const returnContext = location.pathname + location.search;
  useEffect(() => {
    if (baseListContext !== returnContext) setBaseListContext(returnContext);
  }, [baseListContext, returnContext, setBaseListContext]);
  const [creating, setCreating] = useState(false);
  const query = params.get('q') ?? '';
  const view = params.get('view') ?? 'table';
  const sync = params.getAll('sync');
  const tags: Record<string, string> = (() => {
    try {
      const value = JSON.parse(params.get('tags') ?? '{}');
      return value && !Array.isArray(value) && typeof value === 'object' ? value : {};
    } catch {
      return {};
    }
  })();
  const clearFilters = () =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const key of ['q', 'tags', 'sync']) next.delete(key);
      return next;
    });
  const change = (key: string, value: string | string[]) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete(key);
      for (const v of Array.isArray(value) ? value : [value]) if (v) next.append(key, v);
      return next;
    });
  const status = (base: KnowledgeBase) => baseStatus(data, base);
  const bases = data.bases.filter(
    (base) =>
      base.id !== failedBase &&
      Object.entries(tags).every(([key, value]) => base.tags[key] === value) &&
      (!sync.length || sync.includes(status(base))) &&
      `${base.name} ${base.description} ${Object.values(base.tags).join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );
  const count = (base: KnowledgeBase) => baseInventory(data, base).count;
  const bytes = (base: KnowledgeBase) => baseInventory(data, base).bytes;
  const columns: ColumnDef<KnowledgeBase>[] = [
    {
      accessorKey: 'name',
      header: 'Knowledge Base',
      size: 336,
      cell: ({ row }) => (
        <div className='min-w-0 max-w-[320px]' title={row.original.type + ' knowledge base'}>
          <Link
            className={cn(actionText, 'block truncate text-sm font-normal')}
            to={url(`/knowledge-bases/${row.original.id}`)}
          >
            {row.original.name}
          </Link>
          <p
            className='mt-1 max-w-full truncate text-sm font-normal text-body-secondary'
            title={row.original.description}
          >
            {row.original.description}
          </p>
        </div>
      )
    },
    {
      id: 'articles',
      header: 'Type',
      size: 120,
      accessorFn: count,
      cell: ({ row }) => (
        <div className='space-y-1'>
          <span
            aria-label={`${count(row.original)} article slots used`}
            title={`${row.original.type} knowledge base · Article slots used`}
          >
            {count(row.original).toLocaleString()} of {row.original.articleLimit.toLocaleString()}
          </span>
          <Progress
            max={100}
            value={(count(row.original) / row.original.articleLimit) * 100}
            aria-label={`${row.original.name} article capacity`}
            className='block h-0.5 max-w-20 [&::-webkit-progress-value]:bg-warning-400 [&::-moz-progress-bar]:bg-warning-400'
          />
        </div>
      )
    },
    {
      id: 'storage',
      header: 'Storage',
      size: 120,
      accessorFn: bytes,
      cell: ({ row }) => (
        <div className='space-y-1'>
          <span>
            {formatBytes(bytes(row.original))} of {formatBytes(row.original.storageLimit)}
          </span>
          <Progress
            max={100}
            value={(bytes(row.original) / row.original.storageLimit) * 100}
            aria-label={`${row.original.name} storage used`}
            className='block h-0.5 max-w-20 [&::-webkit-progress-value]:bg-warning-400 [&::-moz-progress-bar]:bg-warning-400'
          />
        </div>
      )
    },
    {
      id: 'tags',
      header: 'Tags',
      size: 212,
      accessorFn: (base) =>
        Object.entries(base.tags)
          .map(([key, value]) => `${key}: ${value}`)
          .join(', '),
      cell: ({ row }) => <TagSummary tags={row.original.tags} name={row.original.name} typography='body' />
    },
    {
      id: 'updated',
      header: 'Updated',
      size: 120,
      accessorFn: (base) => baseInventory(data, base).updated,
      cell: ({ getValue }) => timestamp(String(getValue())).split(',')[0]
    },
    {
      id: 'status',
      header: 'Sync Status',
      size: 350,
      accessorFn: status,
      cell: ({ row }) => (
        <div className='space-y-1'>
          <StateChip compact value={status(row.original)} />
          <p className='whitespace-normal text-xs text-body-secondary'>
            Last successful sync: {timestamp(row.original.lastSync)}
          </p>
          {pendingRequests(data, row.original.id).length > 0 && (
            <p className='text-xs text-warning-600'>
              {pendingRequests(data, row.original.id).length} pending change request(s)
            </p>
          )}
          {Boolean(baseSync(data, row.original)?.failures?.length) && (
            <Link
              className='block text-xs text-error-600 hover:underline'
              title={baseSync(data, row.original)?.failures?.join(' ')}
              to={url(`/activity?kb=${row.original.id}&job=${baseSync(data, row.original)?.id}`)}
            >
              View failure details
            </Link>
          )}
        </div>
      )
    }
  ];
  const sorting = params.get('sort') ? [{ id: params.get('sort')!, desc: params.get('direction') === 'desc' }] : [];
  const ordered = useReactTable({
    data: bases,
    columns,
    state: { sorting },
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  });
  return (
    <Page
      title='Knowledge Management'
      crumb='Knowledge Bases'
      subtitle='Manage your knowledge bases and sync with Connect AI Agents'
    >
      <Surface className='min-h-0 flex-1'>
        <div className='@container flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-4'>
          <ArticleDashboard
            articles={data.articles}
            bases={data.bases}
            activity={data.activity}
            variant='knowledge-bases'
            failedBase={failedBase}
          />
          {failedBase && (
            <div
              role='alert'
              className='flex items-center justify-between rounded-sm border border-warning-200 bg-warning-100 p-3 text-sm'
            >
              <span>
                <WarningCircleIcon className='mr-2 inline' aria-hidden />
                {data.bases.find((b) => b.id === failedBase)?.name} failed to load.
              </span>
              <Button variant='ghost' size='xs' onClick={() => setFailedBase('')}>
                Retry failed KB
              </Button>
            </div>
          )}
          <div className='flex shrink-0 flex-wrap items-start justify-between gap-3'>
            <div>
              <h2 className='text-h3'>Knowledge Bases ({bases.length})</h2>
              <p className='text-sm'>Manage your documentation and sync with Q in Connect.</p>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              {admin && (
                <Button size='xs' disabled={data.bases.length >= 10} onClick={() => setCreating(true)}>
                  <PlusIcon aria-hidden />
                  New Knowledge Base
                </Button>
              )}
              <SyncButton
                size='xs'
                triggerLabel={
                  <>
                    <PlugsConnectedIcon aria-hidden />
                    Sync Knowledge Bases
                  </>
                }
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='secondary' size='xs'>
                    Actions
                    <CaretDownIcon aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                  <DropdownMenuItem asChild>
                    <Link to={url('/activity')}>View Sync Activity</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    disabled={!query && !sync.length && !Object.keys(tags).length}
                    onSelect={clearFilters}
                  >
                    Clear Filters
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className='flex shrink-0 flex-wrap items-center gap-2'>
            <div className='w-full sm:w-[360px]'>
              <Search
                fullWidth
                value={query}
                onChange={(value) => change('q', value)}
                placeholder='Search Knowledge Bases'
              />
            </div>
            <div className='w-[250px]'>
              <TagPicker
                filter
                showSelectionSummary
                tags={tags}
                onChange={(values) => change('tags', Object.keys(values).length ? JSON.stringify(values) : '')}
                label='Tags'
              />
            </div>
            <div className='w-[250px]'>
              <RailFilter
                showSelectionSummary
                label='Sync Status'
                selected={sync}
                options={['Succeeded', 'Partial failure', 'Never synced', 'No recorded attempt']}
                onChange={(values) => change('sync', values)}
              />
            </div>
            <div className='ml-auto'>
              <ViewSwitch value={view} onChange={(value) => change('view', value)} />
            </div>
          </div>
          <div className='min-h-0 flex-1 overflow-auto'>
            {view === 'table' ? (
              <div className='overflow-hidden rounded-md border'>
                <DataTable
                  naturalHeight
                  data={bases}
                  columns={columns}
                  getRowId={(base) => base.id}
                  sorting={sorting}
                  onSortingChange={(sorting) =>
                    setParams((previous) => {
                      const next = new URLSearchParams(previous);
                      next.delete('sort');
                      next.delete('direction');
                      if (sorting[0]) {
                        next.set('sort', sorting[0].id);
                        next.set('direction', sorting[0].desc ? 'desc' : 'asc');
                      }
                      return next;
                    })
                  }
                  noResultsState={<Empty title='No matching knowledge bases' />}
                  classOverrides={{
                    table: 'table-fixed min-w-[1100px]',
                    cell: 'px-2 py-2 text-sm font-normal align-middle',
                    row: 'h-10',
                    header:
                      'bg-neutral-100 [&_tr]:bg-neutral-100 [&_th]:h-12 [&_th:nth-child(1)]:w-[336px] [&_th:nth-child(2)]:w-[120px] [&_th:nth-child(3)]:w-[120px] [&_th:nth-child(4)]:w-[212px] [&_th:nth-child(5)]:w-[120px]'
                  }}
                />
              </div>
            ) : (
              <div className='grid items-start gap-4 @min-[700px]:grid-cols-2 @min-[1100px]:grid-cols-3'>
                {ordered.getSortedRowModel().rows.map(({ original: base }) => (
                  <KnowledgeBaseCard key={base.id} base={base} data={data} />
                ))}
                {!bases.length && (
                  <div className='col-span-full'>
                    <Empty title='No matching knowledge bases' />
                  </div>
                )}
              </div>
            )}
          </div>
          <p className='shrink-0 text-xs text-body-secondary'>
            Capacity values are sample configuration. Sync results do not establish AI retrieval readiness.
          </p>
        </div>
      </Surface>
      {creating && (
        <SimpleDialog
          title='New knowledge base'
          description='Create an external knowledge base in local sample data.'
          initial={{ name: '', description: '' }}
          fields={[
            { name: 'name', label: 'Name', required: true },
            { name: 'description', label: 'Description' }
          ]}
          onClose={() => setCreating(false)}
          action='Create knowledge base'
          onSubmit={(values) => {
            const created: KnowledgeBase = {
              ...values,
              id: id(),
              type: 'External',
              tags: {},
              created: now(),
              articleLimit: 5000,
              storageLimit: 5368709120
            };
            setData((previous) => ({
              ...previous,
              bases: mode === 'Immediate' ? [...previous.bases, created] : previous.bases,
              activity: [
                {
                  id: id(),
                  kbId: created.id,
                  name: `Create knowledge base · ${created.name}`,
                  kind: 'Change request',
                  status: mode === 'Immediate' ? 'Applied' : mode === 'Approval' ? 'Awaiting approval' : 'Scheduled',
                  actor: 'You',
                  date: now(),
                  proposedBase: created,
                  scheduledFor: mode === 'Scheduled' ? new Date(Date.now() + 86400000).toISOString() : undefined
                },
                ...previous.activity
              ]
            }));
            setCreating(false);
            notify(
              mode === 'Immediate'
                ? 'Knowledge base created in sample data.'
                : 'Knowledge base creation recorded in Sync Activity.'
            );
          }}
        />
      )}
    </Page>
  );
}
export { Workspace } from '@@/prototypes/km/workspace/Workspace';
