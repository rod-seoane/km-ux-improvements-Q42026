import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  PlusIcon,
  SlidersIcon,
  UploadSimpleIcon,
  TrashIcon,
  TagIcon,
  FlaskIcon,
  WarningCircleIcon,
  CaretDownIcon,
  GearIcon,
  CloudCheckIcon,
  ArrowCounterClockwiseIcon
} from '@phosphor-icons/react';
import { getCoreRowModel, getSortedRowModel, useReactTable, type RowSelectionState } from '@tanstack/react-table';
import { DataTable, type ColumnDef } from '@@/ui/components/data-table';
import { DataTableActionsCell } from '@@/ui/components/data-table/components/DataTableActionsCell';
import { FilterPanel } from '@@/ui/components/FilterPanel/FilterPanel';
import { Button } from '@@/ui/primitives/button';
import { Checkbox } from '@@/ui/primitives/checkbox';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';
import { usePrototype, url } from '@@/prototypes/km/PrototypeContext';
import { CollectionFrame, Surface, ViewSwitch, Search, StateChip, Empty, actionText } from '@@/prototypes/km/shared';
import { TagPicker, TagChips, TagSummary } from '@@/prototypes/km/Tags';
import { RailFilter } from '@@/prototypes/km/Filters';
import { UploadModal } from '@@/prototypes/km/UploadModal';
import { AgentTester } from '@@/prototypes/km/AgentTester';
import { formatBytes, revision, timestamp, submitArticle, deleteArticle, type Article } from '@@/prototypes/km/model';
import { cn } from '@@/lib/utils';
import { DropdownMenu } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuContent } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuItem } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuTrigger } from '@@/ui/primitives/dropdown-menu';
import { ArticleDashboard } from '@@/prototypes/km/library/ArticleDashboard';
import { BulkArticleActions } from '@@/prototypes/km/library/BulkArticleActions';
import { KnowledgeBaseTags } from '@@/prototypes/km/library/KnowledgeBaseTags';
interface Outcome {
  articleId: string;
  name: string;
  status: string;
  error?: string;
}
export function Library({
  embeddedKbId,
  insights
}: { embeddedKbId?: string; insights?: Record<string, { queries: number; coverage: number }> } = {}) {
  const embedded = Boolean(embeddedKbId);
  const location = useLocation();
  const navigate = useNavigate();
  const scrollKey = `km-library-scroll:${embeddedKbId ?? 'all'}`;
  const { data, setData, admin, mode, failedBase, setFailedBase, listContext, setListContext } = usePrototype();
  const [params, setParams] = useSearchParams();
  const selection: RowSelectionState = Object.fromEntries(params.getAll('selected').map((id) => [id, true]));
  const setSelection = (value: RowSelectionState | ((previous: RowSelectionState) => RowSelectionState)) =>
    setParams(
      (previous) => {
        const before = Object.fromEntries(previous.getAll('selected').map((id) => [id, true]));
        const updated = typeof value === 'function' ? value(before) : value;
        const next = new URLSearchParams(previous);
        next.delete('selected');
        for (const [id, checked] of Object.entries(updated)) if (checked) next.append('selected', id);
        return next;
      },
      { replace: true }
    );
  const [upload, setUpload] = useState(false);
  const [bulk, setBulk] = useState<'add' | 'remove' | 'delete' | null>(null);
  const [bulkTags, setBulkTags] = useState<Record<string, string>>({});
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [testArticle, setTestArticle] = useState<Article | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const query = params.get('q') ?? '';
  const kb = embeddedKbId ?? params.get('kb') ?? '';
  const view = params.get('view') ?? 'table';
  const formats = params.getAll('format');
  const flows = params.getAll('flow');
  const tags: Record<string, string> = (() => {
    try {
      const value = JSON.parse(params.get('tags') ?? '{}');
      return value && !Array.isArray(value) && typeof value === 'object' ? value : {};
    } catch {
      return {};
    }
  })();
  const syncDates = params.getAll('syncDate');
  const limit = Math.max(20, Math.floor(Number(params.get('limit')) || 20));
  const sync = params.getAll('sync');
  const returnContext = location.pathname + (params.toString() ? '?' + params.toString() : '');
  useEffect(() => {
    if (listContext !== returnContext) setListContext(returnContext);
  }, [returnContext, listContext, setListContext]);
  const change = (key: string, value: string | string[]) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete(key);
      if (key !== 'view' && key !== 'limit') {
        next.delete('selected');
        next.delete('limit');
      }
      for (const entry of Array.isArray(value) ? value : [value]) if (entry) next.append(key, entry);
      return next;
    });
  };
  const base = data.bases.find((b) => b.id === kb);
  const scopedBases = data.bases.filter((row) => (!kb || row.id === kb) && row.id !== failedBase);
  const scopedArticles = data.articles.filter((article) => scopedBases.some((row) => row.id === article.kbId));
  const articles = scopedArticles.filter(
    (a) =>
      a.kbId !== failedBase &&
      (!kb || a.kbId === kb) &&
      (!formats.length || formats.includes(a.format)) &&
      (!flows.length || flows.includes(a.flow || 'No association')) &&
      (!sync.length || sync.includes(a.syncState)) &&
      (!syncDates.length ||
        syncDates.some((range) => {
          const date = data.bases.find((row) => row.id === a.kbId)?.lastSync;
          if (range === 'Never synced') return !date;
          if (!date) return false;
          const days = range === 'Last 7 days' ? 7 : range === 'Last 30 days' ? 30 : 90;
          return Date.parse(date) >= Date.now() - days * 86400000;
        })) &&
      Object.entries(tags).every(([key, value]) => a.tags[key] === value) &&
      a.name.toLowerCase().includes(query.toLowerCase())
  );
  const selected = data.articles.filter((a) => selection[a.id]);
  const performBulk = () => {
    const results: Outcome[] = [];
    let next = data;
    for (const article of selected) {
      if (data.bases.find((b) => b.id === article.kbId)?.type !== 'External') {
        results.push({
          articleId: article.id,
          name: article.name,
          status: 'Failed',
          error: 'Externally managed content cannot be changed here.'
        });
        continue;
      }
      const status = mode === 'Immediate' ? 'Completed' : mode === 'Approval' ? 'Awaiting approval' : 'Scheduled';
      if (bulk === 'delete') {
        next = deleteArticle(next, article, mode);
      } else {
        const updatedTags = { ...article.tags };
        for (const [key, value] of Object.entries(bulkTags)) {
          if (bulk === 'remove') {
            if (updatedTags[key] === value) delete updatedTags[key];
          } else updatedTags[key] = value;
        }
        next = submitArticle(next, { ...article, tags: updatedTags }, mode);
      }
      results.push({ articleId: article.id, name: article.name, status });
    }
    setData(next);
    setOutcomes(results);
    setSelection(
      Object.fromEntries(
        selected.filter((a) => results.find((r) => r.articleId === a.id)?.status === 'Failed').map((a) => [a.id, true])
      )
    );
    setBulk(null);
    setBulkTags({});
  };
  const columns: ColumnDef<Article>[] = [
    {
      accessorKey: 'name',
      header: 'Article Title',
      size: 175,
      cell: ({ row }) => (
        <div className='min-w-0'>
          <Link
            className={cn(actionText, 'block truncate text-sm font-normal')}
            onClick={() => sessionStorage.setItem(scrollKey, String(scrollTop))}
            to={url(`/articles/${row.original.id}`)}
          >
            {row.original.name}
          </Link>
          {!kb && (
            <Link
              className='block truncate text-sm font-normal text-body-secondary hover:underline'
              to={url(`/knowledge-bases/${row.original.kbId}`)}
            >
              {data.bases.find((base) => base.id === row.original.kbId)?.name}
            </Link>
          )}
        </div>
      )
    },
    ...(insights
      ? [
          {
            id: 'queries',
            header: 'Queries (sample)',
            accessorFn: (article: Article) => insights[article.id]?.queries ?? 0,
            size: 120
          },
          {
            id: 'coverage',
            header: 'Answer rate (sample)',
            accessorFn: (article: Article) => insights[article.id]?.coverage ?? 0,
            size: 140,
            cell: ({ getValue }: { getValue: () => unknown }) => `${getValue()}%`
          }
        ]
      : []),
    {
      accessorKey: 'format',
      header: 'Format',
      enableSorting: false,
      size: 56,
      cell: ({ getValue }) => (
        <span className='rounded-sm bg-neutral-100 px-1 text-caption-read'>{String(getValue())}</span>
      )
    },
    { accessorKey: 'size', header: 'Size', size: 64, cell: ({ getValue }) => formatBytes(Number(getValue())) },
    {
      id: 'tags',
      header: 'Tags',
      size: 192,
      accessorFn: (article) =>
        Object.entries(article.tags)
          .map(([key, value]) => `${key}: ${value}`)
          .join(', '),
      cell: ({ row }) => <TagSummary tags={row.original.tags} name={row.original.name} typography='body' />
    },
    {
      accessorKey: 'flow',
      header: 'Associated Flow',
      enableSorting: false,
      size: 150,
      cell: ({ getValue }) => String(getValue() || '—')
    },
    {
      id: 'version',
      header: 'Version',
      enableSorting: false,
      size: 60,
      accessorFn: (article) => revision(article),
      cell: ({ getValue }) => `v.${getValue()}`
    },
    {
      accessorKey: 'updated',
      header: 'Last Updated',
      size: 123,
      cell: ({ getValue }) => timestamp(String(getValue())).split(',')[0]
    },
    {
      accessorKey: 'syncState',
      header: 'Sync Status',
      size: 125,
      cell: ({ getValue }) => <StateChip compact value={String(getValue())} />
    },
    {
      id: 'actions',
      size: 30,
      cell: ({ row, column }) => (
        <DataTableActionsCell
          actions={column.columnDef.meta?.actions?.(row.original) ?? []}
          itemClassName='text-caption-read-lg font-semibold tracking-wide'
        />
      ),
      meta: {
        actions: (article: Article) => [
          { label: 'Open article', onClick: () => navigate(url(`/articles/${article.id}`)) },
          { label: 'Test connection', onClick: () => setTestArticle(article), icon: <FlaskIcon aria-hidden /> },
          ...(admin
            ? [
                {
                  label: 'Add tags',
                  onClick: () => {
                    setSelection({ [article.id]: true });
                    setBulk('add');
                  },
                  icon: <TagIcon aria-hidden />
                },
                {
                  label: 'Delete article',
                  onClick: () => {
                    setSelection({ [article.id]: true });
                    setBulk('delete');
                  },
                  destructive: true,
                  icon: <TrashIcon aria-hidden />
                }
              ]
            : [])
        ]
      }
    }
  ];
  const sorting = params.get('sort') ? [{ id: params.get('sort')!, desc: params.get('direction') === 'desc' }] : [];
  // This table only orders the full result set before slicing; it owns no page state.
  const sorted = useReactTable({
    autoResetPageIndex: false,
    data: articles,
    columns,
    state: { sorting },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  });
  const visibleArticles = sorted
    .getSortedRowModel()
    .rows.slice(0, limit)
    .map((row) => row.original);
  return (
    <CollectionFrame
      embedded={embedded}
      title={base?.name ?? 'Articles'}
      crumb='Articles'
      subtitle={base?.description ?? 'Manage your documentation across knowledge bases.'}
      actions={
        <>
          {base && admin && (
            <Button variant='secondary' asChild>
              <Link to={url(`/knowledge-bases/${base.id}?tab=settings`)}>
                <GearIcon aria-hidden />
                Edit Settings
              </Link>
            </Button>
          )}
          <Button variant='secondary' asChild>
            <Link to={url(`/activity${kb ? `?kb=${kb}` : ''}`)}>
              <CloudCheckIcon aria-hidden />
              View Sync Activity
            </Link>
          </Button>
        </>
      }
    >
      <Surface className='min-h-0 flex-1 overflow-hidden'>
        <div className='flex h-full min-h-0'>
          <FilterPanel
            toggleIcon={<SlidersIcon aria-hidden />}
            storageKey={embedded ? `km-workspace-filters:${kb}` : 'km-prototype-article-filters'}
            defaultOpen={!embedded}
            activeFilterCount={
              (!embedded && kb ? 1 : 0) +
              (query ? 1 : 0) +
              formats.length +
              flows.length +
              Object.keys(tags).length +
              sync.length +
              syncDates.length
            }
            onClearFilters={() => {
              setSelection({});
              setParams(
                embedded ? { tab: 'articles', ...(params.get('period') ? { period: params.get('period')! } : {}) } : {}
              );
            }}
          >
            {!embedded && (
              <RailFilter
                showSelectionSummary
                label='Knowledge Base'
                selected={base ? [base.name] : []}
                options={data.bases.map((row) => row.name)}
                onChange={(values) => change('kb', data.bases.find((row) => row.name === values.at(-1))?.id ?? '')}
              />
            )}
            <RailFilter
              showSelectionSummary
              label='Sync Date'
              description='Filter by the knowledge base’s last successful synchronization.'
              selected={syncDates}
              options={['Last 7 days', 'Last 30 days', 'Last 90 days', 'Never synced']}
              onChange={(values) => change('syncDate', values)}
            />
            <RailFilter
              showSelectionSummary
              label='Format'
              selected={formats}
              options={['TXT', 'HTML', 'PDF', 'DOCX']}
              onChange={(values) => change('format', values)}
            />
            <TagPicker
              tags={tags}
              onChange={(values) => change('tags', Object.keys(values).length ? JSON.stringify(values) : '')}
              filter
              showSelectionSummary
              label='Tags'
            />
            <details className='text-xs text-body-secondary'>
              <summary className='cursor-pointer'>More filters</summary>
              <div className='mt-3 space-y-4'>
                <RailFilter
                  showSelectionSummary
                  label='Associated Flow'
                  selected={flows}
                  options={Array.from(new Set(data.articles.map((a) => a.flow || 'No association')))}
                  onChange={(values) => change('flow', values)}
                />
                <RailFilter
                  showSelectionSummary
                  label='Sync Status'
                  selected={sync}
                  options={['Synced', 'Never synced', 'Not confirmed']}
                  onChange={(values) => change('sync', values)}
                />
              </div>
            </details>
            {base && !embedded && <KnowledgeBaseTags key={base.id} base={base} />}
          </FilterPanel>
          <div className='@container flex min-h-0 min-w-0 flex-1 flex-col p-4'>
            {!embedded && <ArticleDashboard articles={scopedArticles} bases={scopedBases} activity={data.activity} />}
            {failedBase && (
              <div
                role='alert'
                className='mb-3 flex shrink-0 items-center justify-between rounded-sm border border-warning-200 bg-warning-100 p-2 text-sm'
              >
                <span>
                  <WarningCircleIcon className='mr-2 inline' aria-hidden />
                  {data.bases.find((b) => b.id === failedBase)?.name} failed to load. Showing articles from the
                  remaining knowledge bases.
                </span>
                <Button variant='ghost' size='xs' onClick={() => setFailedBase('')}>
                  Retry failed KB
                </Button>
              </div>
            )}
            <div className='mb-4 flex shrink-0 flex-wrap items-start justify-between gap-3'>
              <div>
                <h2 className='text-h2'>Articles ({articles.length.toLocaleString()})</h2>
                <p className='text-sm'>Manage your documentation and sync with Q in Connect.</p>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                {admin && (
                  <>
                    <Button size='xs' onClick={() => setUpload(true)}>
                      <UploadSimpleIcon aria-hidden />
                      Upload Articles
                    </Button>
                    <Button variant='secondary' size='xs' asChild>
                      <Link to={url(`/articles/new${kb ? `?kb=${kb}` : ''}`)}>
                        <PlusIcon aria-hidden />
                        Create Article
                      </Link>
                    </Button>
                  </>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant='secondary' size='xs'>
                      Actions
                      <CaretDownIcon aria-hidden />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem onSelect={() => navigate(url(`/activity${kb ? `?kb=${kb}` : ''}`))}>
                      <CloudCheckIcon aria-hidden />
                      View Sync Activity
                    </DropdownMenuItem>
                    <DropdownMenuItem disabled={!articles.length} onSelect={() => setTestArticle(articles[0])}>
                      <FlaskIcon aria-hidden />
                      Test connection
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <div className='mb-4 flex shrink-0 flex-wrap items-center gap-4'>
              <div className='w-full min-w-56 sm:w-[360px]'>
                <Search value={query} onChange={(value) => change('q', value)} fullWidth />
              </div>
              {admin && (
                <BulkArticleActions count={selected.length} onAction={setBulk} onClear={() => setSelection({})} />
              )}
              <div className='ml-auto'>
                <ViewSwitch value={view} onChange={(value) => change('view', value)} />
              </div>
            </div>
            <div
              className='min-h-0 flex-1 overflow-hidden'
              onScrollCapture={(event) => {
                const target = event.target as HTMLElement;
                setScrollTop(target.scrollTop);
                sessionStorage.setItem(scrollKey, String(target.scrollTop));
              }}
              ref={(element) => {
                if (element && !scrollTop) {
                  const scroller = element.querySelector(
                    '[data-slot="table-container"], [data-slot="article-card-scroll"]'
                  );
                  if (scroller) scroller.scrollTop = Number(sessionStorage.getItem(scrollKey) ?? 0);
                }
              }}
            >
              {view === 'table' ? (
                <DataTable
                  data={visibleArticles}
                  columns={columns}
                  getRowId={(article) => article.id}
                  sorting={
                    params.get('sort') ? [{ id: params.get('sort')!, desc: params.get('direction') === 'desc' }] : []
                  }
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
                  selectable={admin}
                  selection={selection}
                  onSelectionChange={setSelection}
                  pagination={{
                    mode: 'loadMore',
                    hasMore: articles.length > limit,
                    onLoadMore: () => change('limit', String(limit + 20))
                  }}
                  classOverrides={{
                    table: 'border-separate border-spacing-0',
                    cell: 'text-sm px-2 py-2',
                    row: 'h-10',
                    header: 'bg-neutral-100 [&_tr]:bg-neutral-100 [&_th]:h-12'
                  }}
                />
              ) : (
                <div data-slot='article-card-scroll' className='h-full overflow-y-auto'>
                  <div className='grid auto-rows-fr items-stretch gap-3.5 @min-[700px]:grid-cols-2 @min-[1080px]:grid-cols-3'>
                    {visibleArticles.map((article) => (
                      <Surface
                        key={article.id}
                        className={cn(
                          'min-w-0 rounded-md transition-colors hover:bg-action-primary-100/50',
                          selection[article.id] && 'bg-action-primary-100/50'
                        )}
                      >
                        <div className='flex min-h-[154px] flex-1 flex-col gap-4 p-3'>
                          <div className='flex h-8 items-center justify-between'>
                            {admin ? (
                              <div className='flex h-8 items-center p-1'>
                                <Checkbox
                                  aria-label={`Select ${article.name}`}
                                  checked={!!selection[article.id]}
                                  onCheckedChange={(value) =>
                                    setSelection((previous) => ({ ...previous, [article.id]: value === true }))
                                  }
                                />
                              </div>
                            ) : (
                              <span />
                            )}
                            <StateChip value={article.syncState} />
                          </div>
                          <div className='flex items-start justify-between gap-2 text-sm [text-box-trim:trim-both] [text-box-edge:cap_alphabetic]'>
                            <Link
                              className={cn(actionText, 'min-w-0 flex-1 break-words')}
                              onClick={() => sessionStorage.setItem(scrollKey, String(scrollTop))}
                              to={url(`/articles/${article.id}`)}
                            >
                              {article.name}
                            </Link>
                            <span className='shrink-0 text-right text-body-secondary'>
                              {article.format} · v.{revision(article)} · {formatBytes(article.size)}
                            </span>
                          </div>
                          <div className='space-y-2'>
                            <p className='break-words text-caption-read font-semibold uppercase [text-box-trim:trim-both] [text-box-edge:cap_alphabetic]'>
                              {article.flow ? `Flow: ${article.flow}` : 'No associated flow'}
                            </p>
                            <TagChips tags={article.tags} compact card />
                          </div>
                          <p className='mt-auto text-xs text-body-secondary [text-box-trim:trim-both] [text-box-edge:cap_alphabetic]'>
                            Modified {timestamp(article.updated)}
                          </p>
                        </div>
                      </Surface>
                    ))}
                  </div>
                  {!articles.length && <Empty title='No matching articles' />}
                  {articles.length > limit && (
                    <Button
                      variant='secondary'
                      size='small'
                      className='mt-4'
                      onClick={() => change('limit', String(limit + 20))}
                    >
                      <ArrowCounterClockwiseIcon aria-hidden />
                      Load more
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Surface>
      <UploadModal
        open={upload}
        onClose={() => setUpload(false)}
        initialKb={kb}
        workspaceContext={embedded ? returnContext : undefined}
      />
      {testArticle && (
        <AgentTester
          open
          onOpenChange={(open) => {
            if (!open) setTestArticle(null);
          }}
          article={testArticle}
        />
      )}
      <Dialog
        open={bulk !== null}
        onOpenChange={(open) => {
          if (!open) setBulk(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {bulk === 'delete' ? 'Delete selected articles?' : bulk === 'remove' ? 'Remove tags' : 'Add tags'}
            </DialogTitle>
            <DialogDescription>
              {selected.length} articles across {new Set(selected.map((a) => a.kbId)).size} knowledge bases. Changes
              will be{' '}
              {mode === 'Immediate'
                ? 'applied immediately'
                : mode === 'Approval'
                  ? 'submitted for approval'
                  : 'scheduled for tomorrow'}
              .
            </DialogDescription>
          </DialogHeader>
          {bulk !== 'delete' && (
            <>
              <TagPicker tags={bulkTags} onChange={setBulkTags} />
              <TagChips
                tags={bulkTags}
                onRemove={(key) =>
                  setBulkTags((previous) => Object.fromEntries(Object.entries(previous).filter(([k]) => k !== key)))
                }
              />
            </>
          )}
          <ul className='max-h-52 space-y-2 overflow-y-auto text-sm'>
            {selected.map((article) => (
              <li key={article.id}>
                <strong>{article.name}</strong>
                <p className='text-body-secondary'>
                  {data.bases.find((b) => b.id === article.kbId)?.name} · {article.flow || 'No associated flow'}
                </p>
              </li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant='secondary' onClick={() => setBulk(null)}>
              Cancel
            </Button>
            <Button
              variant={bulk === 'delete' ? 'destructive' : 'primary'}
              disabled={bulk !== 'delete' && !Object.keys(bulkTags).length}
              onClick={performBulk}
            >
              {bulk === 'delete' ? 'Delete articles' : 'Apply tags'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={outcomes.length > 0}
        onOpenChange={(open) => {
          if (!open) setOutcomes([]);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk operation results</DialogTitle>
            <DialogDescription>
              {outcomes.filter((o) => o.status !== 'Failed').length} processed ·{' '}
              {outcomes.filter((o) => o.status === 'Failed').length} failed. Failed articles remain selected.
            </DialogDescription>
          </DialogHeader>
          <div className='max-h-80 space-y-3 overflow-y-auto'>
            {outcomes.map((outcome, index) => (
              <div key={index} className='rounded-sm border p-3'>
                <p className='mb-2 text-sm font-semibold'>{outcome.name}</p>
                <StateChip value={outcome.status} />
                {outcome.error && <p className='mt-2 text-sm text-error-600'>{outcome.error}</p>}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setOutcomes([])}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </CollectionFrame>
  );
}
