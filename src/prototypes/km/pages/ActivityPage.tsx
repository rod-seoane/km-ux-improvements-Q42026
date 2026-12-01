import { inPeriod, periodDates, type ReviewPeriod } from '@@/prototypes/km/workspace/review-model';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowsClockwiseIcon,
  CaretDownIcon,
  CaretUpIcon,
  PlugsConnectedIcon,
  SlidersIcon
} from '@phosphor-icons/react';
import { DataTable, type ColumnDef } from '@@/ui/components/data-table';
import { Button } from '@@/ui/primitives/button';
import { usePrototype, url } from '@@/prototypes/km/PrototypeContext';
import { CollectionFrame, Surface, StateChip, SyncButton, baseSync, Empty, actionText } from '@@/prototypes/km/shared';
import { RailFilter } from '@@/prototypes/km/Filters';
import { FilterPanel } from '@@/ui/components/FilterPanel/FilterPanel';
import { AlertMessage } from '@@/ui/primitives/alert-message';
import { baseStatus } from '@@/prototypes/km/bases/utils';
import { timestamp, pendingRequests, resolveRequest, type KnowledgeBase } from '@@/prototypes/km/model';
export function ActivityPage({
  embeddedKbId,
  activityKind,
  reviewPeriod: period
}: { embeddedKbId?: string; activityKind?: 'Synchronization' | 'Change request'; reviewPeriod?: ReviewPeriod } = {}) {
  const embedded = Boolean(embeddedKbId);
  const { data, setData, admin, notify, files, setFiles, setListContext } = usePrototype();
  const [params, setParams] = useSearchParams();
  const expanded = params.getAll('job');
  const selected = (key: string) => params.getAll(key).filter((value) => value && value !== 'all');
  const kb = embeddedKbId ? [embeddedKbId] : selected('kb');
  const kind = activityKind ? [activityKind] : selected('kind');
  const status = selected('status');
  const change = (key: string, values: string[]) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.delete(key);
      for (const value of values) next.append(key, value);
      return next;
    });
  const clearFilters = () =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const key of ['status', ...(!embedded ? ['kb', 'kind'] : [])]) next.delete(key);
      return next;
    });
  const toggle = (id: string) =>
    change('job', expanded.includes(id) ? expanded.filter((value) => value !== id) : [...expanded, id]);
  const jobs = data.activity
    .filter(
      (job) =>
        (!kb.length || kb.includes(job.kbId)) &&
        (!kind.length || kind.includes(job.kind)) &&
        (!status.length || status.includes(job.status)) &&
        (!period || job.kind !== 'Synchronization' || inPeriod(job.date, period))
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const knowledgeBaseOptions = [
    ...data.bases.map((base) => ({ value: base.id, label: base.name })),
    ...Array.from(new Set(data.activity.map((job) => job.kbId)))
      .filter((id) => !data.bases.some((base) => base.id === id))
      .map((id) => ({
        value: id,
        label:
          id === 'organization'
            ? 'Organization'
            : (data.activity.find((job) => job.kbId === id)?.proposedBase?.name ?? `Unavailable knowledge base (${id})`)
      }))
  ];
  const columns: ColumnDef<KnowledgeBase>[] = [
    {
      accessorKey: 'name',
      header: 'Knowledge Base',
      size: 336,
      cell: ({ row }) => (
        <Link className={actionText} to={url(`/knowledge-bases/${row.original.id}`)}>
          {row.original.name}
        </Link>
      )
    },
    {
      id: 'status',
      header: 'Sync Status',
      size: 296,
      accessorFn: (base) => baseStatus(data, base),
      cell: ({ getValue }) => <StateChip compact value={String(getValue())} />
    },
    {
      id: 'pending',
      header: 'Pending Requests',
      size: 176,
      accessorFn: (base) => pendingRequests(data, base.id).length
    },
    {
      accessorKey: 'lastSync',
      header: 'Last Successful Sync',
      size: 196,
      cell: ({ getValue }) => (
        <span title={timestamp(getValue() as string | undefined)}>
          {timestamp(getValue() as string | undefined).split(',')[0]}
        </span>
      )
    },
    {
      id: 'latest',
      header: 'Latest Attempt',
      size: 420,
      accessorFn: (base) => baseSync(data, base)?.date ?? '',
      cell: ({ getValue }) => (
        <span title={getValue() ? timestamp(String(getValue())) : 'No recorded attempt'}>
          {getValue() ? timestamp(String(getValue())).split(',')[0] : '—'}
        </span>
      )
    }
  ];
  return (
    <CollectionFrame
      embedded={embedded}
      title='Sync Activity'
      subtitle='Manage your knowledge bases and sync with Connect AI Agents'
    >
      <Surface className='min-h-0 flex-1 overflow-hidden'>
        <div className='@container flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4'>
          {!embedded && (
            <>
              <section className='shrink-0'>
                <h2 className='mb-3 text-h3'>Activity by Knowledge Base</h2>
                <div className='overflow-auto rounded-md border border-neutral-300'>
                  <DataTable
                    naturalHeight
                    data={data.bases}
                    columns={columns}
                    getRowId={(base) => base.id}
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
                    classOverrides={{
                      table: 'table-fixed min-w-[1000px]',
                      cell: 'px-2 py-3 text-sm',
                      header:
                        'bg-neutral-100 [&_tr]:bg-neutral-100 [&_th]:h-12 [&_th:nth-child(1)]:w-[336px] [&_th:nth-child(2)]:w-[296px] [&_th:nth-child(3)]:w-[176px] [&_th:nth-child(4)]:w-[196px]'
                    }}
                  />
                </div>
              </section>
            </>
          )}
          <section className='space-y-3'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <div>
                <h2 className='text-h4'>
                  {activityKind === 'Synchronization'
                    ? 'Synchronization history'
                    : activityKind === 'Change request'
                      ? 'Change requests'
                      : 'Recent requests and sync jobs'}
                </h2>
                {period && (
                  <p className='mt-1 text-sm text-body-secondary'>
                    {periodDates(period)} · {period.label}
                  </p>
                )}
                {activityKind === 'Change request' && (
                  <p className='mt-1 text-sm text-body-secondary'>
                    Review the proposed change before approving or rejecting it. Open requests are not limited by the
                    review period.
                  </p>
                )}
              </div>
            </div>
            <div className='flex min-w-0 flex-col border-y border-neutral-300 @min-[800px]:flex-row'>
              <FilterPanel
                toggleIcon={<SlidersIcon aria-hidden />}
                activeFilterCount={status.length + (!embedded ? kb.length + kind.length : 0)}
                onClearFilters={clearFilters}
                className='shrink-0 border-neutral-300 data-[state=open]:w-full @min-[800px]:data-[state=open]:w-[260px] [&_h3]:text-h4'
                defaultOpen={!embedded}
              >
                {!embedded && (
                  <>
                    <RailFilter
                      showSelectionSummary
                      label='Knowledge Bases'
                      options={knowledgeBaseOptions}
                      selected={kb}
                      onChange={(values) => change('kb', values)}
                    />
                    <RailFilter
                      showSelectionSummary
                      label='Activity'
                      options={['Change request', 'Synchronization']}
                      selected={kind}
                      onChange={(values) => change('kind', values)}
                    />
                  </>
                )}
                <RailFilter
                  showSelectionSummary
                  label='Status'
                  options={['Awaiting approval', 'Scheduled', 'Applied', 'Rejected', 'Succeeded', 'Partial failure']}
                  selected={status}
                  onChange={(values) => change('status', values)}
                />
              </FilterPanel>
              <div className='min-w-0 flex-1 space-y-2 p-4'>
                {jobs.map((job) => (
                  <article
                    key={job.id}
                    aria-label={job.name}
                    className='min-w-0 overflow-hidden rounded-sm border border-neutral-300'
                  >
                    <div className='flex flex-wrap items-center gap-4 p-4'>
                      <div className='w-32 shrink-0'>
                        <StateChip card value={job.status} />
                      </div>
                      <div className='min-w-0 flex-1 basis-48'>
                        <h3 className='break-words text-xs font-semibold text-action-primary'>{job.name}</h3>
                        <p className='mt-1 text-xs text-body-secondary'>
                          {job.kind} · Started {timestamp(job.date)} · by {job.actor}
                          {job.scheduledFor && ` · Scheduled for ${timestamp(job.scheduledFor)}`}
                        </p>
                      </div>
                      {job.kind === 'Synchronization' && (
                        <span className='text-xs text-body-secondary'>
                          {job.success ?? 0} succeeded · {job.failures?.length ?? 0} failed
                        </span>
                      )}
                      <Button
                        variant='secondary'
                        size='xs'
                        aria-expanded={expanded.includes(job.id)}
                        aria-controls={`activity-details-${job.id}`}
                        onClick={() => toggle(job.id)}
                      >
                        {expanded.includes(job.id) ? 'Hide details' : 'View details'}
                        {expanded.includes(job.id) ? <CaretUpIcon aria-hidden /> : <CaretDownIcon aria-hidden />}
                      </Button>
                    </div>
                    {expanded.includes(job.id) && (
                      <div
                        id={`activity-details-${job.id}`}
                        className='space-y-3 border-t border-neutral-300 p-4 text-xs'
                      >
                        <div className='flex flex-wrap gap-4'>
                          {data.bases.some((base) => base.id === job.kbId) && (
                            <Link
                              className='text-caption-read font-semibold uppercase hover:text-action-primary hover:underline'
                              to={url(`/knowledge-bases/${job.kbId}`)}
                            >
                              Open Knowledge Base
                            </Link>
                          )}
                          {job.articleId && data.articles.some((article) => article.id === job.articleId) && (
                            <Link
                              className={actionText}
                              onClick={() => {
                                if (embedded)
                                  setListContext(url(`/knowledge-bases/${embeddedKbId}?${params.toString()}`));
                              }}
                              to={url(`/articles/${job.articleId}`)}
                            >
                              Open affected article
                            </Link>
                          )}
                        </div>
                        {job.failures?.map((error) => (
                          <AlertMessage key={error} variant='error' role='alert' className='break-words'>
                            {error}
                          </AlertMessage>
                        ))}
                        {job.kind === 'Synchronization' &&
                        job.failures?.length &&
                        data.bases.some((base) => base.id === job.kbId) ? (
                          <SyncButton
                            size='xs'
                            base={data.bases.find((base) => base.id === job.kbId)}
                            triggerLabel={
                              <>
                                <PlugsConnectedIcon aria-hidden />
                                Sync articles
                              </>
                            }
                          />
                        ) : null}
                        {(job.description || job.criticality) && (
                          <dl className='grid grid-cols-[120px_1fr] gap-2 text-sm'>
                            {job.description && (
                              <>
                                <dt>Description</dt>
                                <dd>{job.description}</dd>
                              </>
                            )}
                            {job.criticality && (
                              <>
                                <dt>Criticality</dt>
                                <dd>{job.criticality === 'URGENT' ? 'Urgent' : 'Normal'}</dd>
                              </>
                            )}
                          </dl>
                        )}
                        {job.proposed && (
                          <section>
                            <h4 className='mb-2 text-base font-semibold'>Requested content</h4>
                            <pre className='max-h-64 overflow-y-auto whitespace-pre-wrap rounded-sm bg-surface-subtle p-3 font-sans'>
                              {job.proposed.content}
                            </pre>
                          </section>
                        )}
                        {job.proposedBase && (
                          <dl className='grid grid-cols-[120px_1fr] gap-2'>
                            <dt>Name</dt>
                            <dd>{job.proposedBase.name}</dd>
                            <dt>Description</dt>
                            <dd>{job.proposedBase.description}</dd>
                            {job.proposedBase.reviewCadence && (
                              <>
                                <dt>Review cadence</dt>
                                <dd>
                                  {job.proposedBase.reviewCadence === 'bimonthly'
                                    ? 'Every two months'
                                    : job.proposedBase.reviewCadence}
                                </dd>
                              </>
                            )}
                            {job.proposedBase.reviewOwner && (
                              <>
                                <dt>Review owner</dt>
                                <dd>{job.proposedBase.reviewOwner}</dd>
                              </>
                            )}
                          </dl>
                        )}
                        {job.deletion && <p>This request will delete the affected article when approved.</p>}
                        {job.status === 'Awaiting approval' && admin && (
                          <div className='flex gap-2'>
                            <Button
                              onClick={() => {
                                setData((previous) => resolveRequest(previous, job.id, true));
                                const scheduled = Boolean(
                                  job.scheduledFor && Date.parse(job.scheduledFor) > Date.now()
                                );
                                if (!scheduled && job.articleId && files[job.id])
                                  setFiles((previous) => ({ ...previous, [job.articleId!]: previous[job.id] }));
                                notify(
                                  scheduled
                                    ? 'Sample request approved and scheduled. Automatic execution is not simulated.'
                                    : 'Sample request approved and applied.'
                                );
                              }}
                            >
                              Approve request
                            </Button>
                            <Button
                              variant='secondary'
                              onClick={() => {
                                setData((previous) => resolveRequest(previous, job.id, false));
                                notify('Sample request rejected.');
                              }}
                            >
                              Reject request
                            </Button>
                          </div>
                        )}
                        {job.status === 'Scheduled' && (
                          <p className='text-body-secondary'>
                            Scheduled scenario only. Automatic execution is not simulated.
                          </p>
                        )}
                        {job.kind === 'Synchronization' && (
                          <p className='flex items-center gap-2 text-xs text-body-secondary'>
                            <ArrowsClockwiseIcon aria-hidden />
                            Synchronization results do not confirm AI indexing, retrieval readiness or the use of a
                            specific article revision.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                ))}
                {!jobs.length && (
                  <Empty
                    title={
                      activityKind === 'Change request'
                        ? 'No change requests to show'
                        : 'No activity matches these filters'
                    }
                  >
                    {embedded ? (
                      <>
                        <p>
                          {activityKind === 'Change request'
                            ? 'Requests for this knowledge base appear here. Pending approvals, scheduled changes and completed updates stay distinct.'
                            : 'No synchronization runs were recorded for this review window.'}
                        </p>
                        {status.length > 0 && (
                          <Button variant='ghost' className='mt-3' onClick={() => change('status', [])}>
                            Show all statuses
                          </Button>
                        )}
                      </>
                    ) : (
                      <Button variant='ghost' size='xs' onClick={clearFilters}>
                        Clear Filters
                      </Button>
                    )}
                  </Empty>
                )}
              </div>
            </div>
          </section>
          <p className='text-xs text-body-secondary'>
            Local prototype: operation history and outcomes use sample data. Pending requests are tracked separately
            from synchronization results.
          </p>
        </div>
      </Surface>
    </CollectionFrame>
  );
}
