import { useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeftIcon, CalendarBlankIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Badge } from '@@/ui/primitives/badge';
import { Label } from '@@/ui/primitives/label';
import { Tabs } from '@@/ui/primitives/tabs';
import { TabsList } from '@@/ui/primitives/tabs';
import { TabsTrigger } from '@@/ui/primitives/tabs';
import { TabsContent } from '@@/ui/primitives/tabs';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';
import { DateRangePicker, DASHBOARD_PRESET_OPTIONS, type DateRangeValue } from '@@/ui/primitives/DateRangePicker';
import { Page, Surface, Empty } from '@@/prototypes/km/shared';
import { Library } from '@@/prototypes/km/pages/Library';
import { ActivityPage } from '@@/prototypes/km/pages/ActivityPage';
import { usePrototype } from '@@/prototypes/km/PrototypeContext';
import { now, formatBytes, type KnowledgeBase } from '@@/prototypes/km/model';
import { WorkspaceOverview, type WorkspaceTab } from '@@/prototypes/km/workspace/WorkspaceOverview';
import { WorkspaceSettings } from '@@/prototypes/km/workspace/WorkspaceSettings';
import {
  ANALYTICS_AS_OF,
  CADENCES,
  periodDates,
  reviewPeriod,
  sampleQueryAnalytics,
  currentSyncReview,
  syncReview,
  type ReviewCadence
} from '@@/prototypes/km/workspace/review-model';
const tabClass =
  'h-5 flex-none rounded-sm px-3 py-1 text-caption-read font-semibold data-[state=active]:border-action-primary data-[state=active]:text-action-primary data-[state=active]:shadow-none';
export function Workspace() {
  const { kbId } = useParams();
  const { data } = usePrototype();
  const base = data.bases.find((row) => row.id === kbId);
  if (!base) return <Empty title='Knowledge base not found' />;
  return <WorkspaceContent key={base.id} base={base} />;
}
function WorkspaceContent({ base }: { base: KnowledgeBase }) {
  const { data, setData, admin, notify, baseListContext } = usePrototype();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [reviewing, setReviewing] = useState(false);
  const tab = (
    ['overview', 'articles', 'sync', 'changes', 'settings'].includes(params.get('tab') ?? '')
      ? params.get('tab')
      : 'overview'
  ) as WorkspaceTab;
  const selected = params.get('period') ?? base.reviewCadence ?? 'quarterly';
  const cadence = (CADENCES.some((item) => item.value === selected) ? selected : 'quarterly') as ReviewCadence;
  const defaultPeriod = reviewPeriod(cadence);
  const from = Number(params.get('from'));
  const to = Number(params.get('to'));
  const customRange =
    params.has('from') &&
    params.has('to') &&
    Number.isFinite(from) &&
    Number.isFinite(to) &&
    from <= to &&
    !Number.isNaN(new Date(to).getTime()) &&
    !Number.isNaN(new Date(from).getTime());
  const period = customRange
    ? {
        key: `range-${from}-${to}`,
        label: 'Custom range',
        start: new Date(from),
        end: new Date(to + 1),
        through: new Date(Math.min(to, ANALYTICS_AS_OF.getTime()))
      }
    : defaultPeriod;
  const rangeEnd = new Date(period.end.getTime() - 1);
  const dateRange: DateRangeValue = {
    from: new Date(period.start.getUTCFullYear(), period.start.getUTCMonth(), period.start.getUTCDate()).getTime(),
    to: new Date(rangeEnd.getUTCFullYear(), rangeEnd.getUTCMonth(), rangeEnd.getUTCDate(), 23, 59, 59, 999).getTime(),
    label: customRange
      ? (params.get('rangeLabel') ?? 'Custom range')
      : CADENCES.find((item) => item.value === cadence)?.label
  };
  const setDateRange = (value: DateRangeValue) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      for (const key of ['from', 'to', 'rangeLabel', 'job']) next.delete(key);
      if (value?.from !== undefined && value?.to !== undefined) {
        const start = new Date(value.from);
        const end = new Date(value.to);
        next.set('from', String(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())));
        next.set('to', String(Date.UTC(end.getFullYear(), end.getMonth(), end.getDate() + 1) - 1));
        if (value.label) next.set('rangeLabel', value.label);
      }
      return next;
    });
  const articles = data.articles.filter((article) => article.kbId === base.id);
  const analytics = sampleQueryAnalytics(base.id, articles, period);
  const sync = syncReview(data.activity, base.id, period);
  const changeRequests = data.activity.filter((job) => job.kbId === base.id && job.kind === 'Change request');
  const reviewed = currentSyncReview(base.reviewHistory, period, sync.jobs);
  const go = (next: WorkspaceTab, extra: Record<string, string> = {}) =>
    setParams((previous) => {
      const nextParams = new URLSearchParams(previous);
      nextParams.set('tab', next);
      for (const key of ['status', 'job', 'kind']) nextParams.delete(key);
      for (const [key, value] of Object.entries(extra)) nextParams.set(key, value);
      return nextParams;
    });
  const returnPath = location.pathname + (params.toString() ? `?${params.toString()}` : '');
  return (
    <Page
      title='Knowledge Management'
      crumb={base.name}
      subtitle='Manage your knowledge bases and sync with Connect AI Agents'
    >
      <Surface className='min-h-0 flex-1'>
        <div className='@container flex min-h-0 flex-1 flex-col gap-4 p-4'>
          <Button variant='ghost' size='xs' className='w-fit shrink-0' asChild>
            <Link to={baseListContext}>
              <ArrowLeftIcon aria-hidden />
              Back to Knowledge Bases
            </Link>
          </Button>
          <div className='flex shrink-0 flex-wrap items-center justify-between gap-4 rounded-md border border-neutral-300 bg-surface-section p-3'>
            <div className='flex flex-wrap items-center gap-4'>
              <div className='flex size-8 items-center justify-center rounded-sm bg-warning-100 text-body-primary'>
                <CalendarBlankIcon aria-hidden size={16} />
              </div>
              <div>
                <div className='flex items-center gap-2'>
                  <h2 className='text-sm font-semibold'>{period.label} Review</h2>
                  <Badge
                    variant='outline'
                    className='h-4 rounded-sm border-transparent bg-neutral-100 px-2 text-caption-read uppercase'
                  >
                    {reviewed ? 'Reviewed' : 'In review'}
                  </Badge>
                </div>
                <p className='mt-1 text-sm text-body-secondary'>
                  {periodDates(customRange ? { ...period, through: rangeEnd } : period)} · Activity through{' '}
                  {ANALYTICS_AS_OF.toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    timeZone: 'UTC'
                  })}
                </p>
              </div>
              <span className='hidden h-8 border-l lg:block' />
              <p className='text-sm font-semibold text-body-primary'>
                <span>
                  {base.reviewOwner || base.tags.Owner || 'Assign a review owner'}
                  <span className='mt-2 block text-sm font-normal text-body-secondary'>
                    {articles.length} articles · {formatBytes(articles.reduce((sum, article) => sum + article.size, 0))}{' '}
                    of {formatBytes(base.storageLimit)}
                  </span>
                </span>
              </p>
            </div>
            <div className='ml-auto flex items-center gap-3'>
              <Label id='workspace-period-label' className='text-sm font-semibold text-body-primary'>
                Time range
              </Label>
              <div role='group' aria-labelledby='workspace-period-label'>
                <DateRangePicker
                  align='end'
                  restartRangeSelection
                  value={dateRange}
                  onApply={setDateRange}
                  onClear={() => setDateRange(null)}
                  presets={DASHBOARD_PRESET_OPTIONS}
                  fullDayRange
                  buttonClassName='h-9 text-sm'
                  actionButtonClassName='bg-action-primary'
                />
              </div>
            </div>
          </div>
          <Tabs
            value={tab}
            onValueChange={(value) => go(value as WorkspaceTab)}
            className='min-h-0 min-w-0 flex-1 gap-1'
          >
            <TabsList className='h-auto max-w-full shrink-0 justify-start gap-1 self-start overflow-x-auto rounded-sm bg-neutral-100 p-1'>
              <TabsTrigger value='overview' className={tabClass}>
                Overview
              </TabsTrigger>
              <TabsTrigger value='articles' className={tabClass}>
                Articles ({articles.length})
              </TabsTrigger>
              <TabsTrigger value='sync' className={tabClass}>
                Sync Activity
              </TabsTrigger>
              <TabsTrigger value='changes' className={tabClass}>
                Change Requests ({changeRequests.length})
              </TabsTrigger>
              <TabsTrigger value='settings' className={tabClass}>
                Settings
              </TabsTrigger>
            </TabsList>
            <TabsContent value='overview' className='mt-0 min-h-0 overflow-y-auto'>
              <WorkspaceOverview
                base={base}
                articles={articles}
                period={period}
                go={go}
                onReview={() => setReviewing(true)}
                returnPath={returnPath}
              />
            </TabsContent>
            <TabsContent value='articles' className='mt-0 min-h-0 overflow-hidden'>
              <Library embeddedKbId={base.id} insights={analytics.insights} />
            </TabsContent>
            <TabsContent value='sync' className='mt-0 min-h-0 overflow-hidden'>
              <ActivityPage embeddedKbId={base.id} activityKind='Synchronization' reviewPeriod={period} />
            </TabsContent>
            <TabsContent value='changes' className='mt-0 min-h-0 overflow-hidden'>
              <ActivityPage embeddedKbId={base.id} activityKind='Change request' />
            </TabsContent>
            <TabsContent value='settings' className='mt-0 min-h-0 overflow-y-auto pr-1'>
              <WorkspaceSettings base={base} />
            </TabsContent>
          </Tabs>
        </div>
      </Surface>
      <Dialog open={reviewing} onOpenChange={setReviewing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark {period.label} sync review complete?</DialogTitle>
            <DialogDescription>
              Record that you have reviewed synchronization activity for {base.name} during {periodDates(period)}.
            </DialogDescription>
          </DialogHeader>
          <Surface>
            <dl className='grid grid-cols-2 gap-3 p-4 text-sm'>
              <dt>Recorded sync runs</dt>
              <dd>{sync.total}</dd>
              <dt>Runs with failures</dt>
              <dd>{sync.failed}</dd>
              <dt>Failed items</dt>
              <dd>{sync.failedItems}</dd>
            </dl>
          </Surface>
          <p className='text-sm text-body-secondary'>
            This records a manual review. It does not resolve errors, approve requests, run synchronization or confirm
            AI retrieval readiness.
          </p>
          <DialogFooter>
            <Button variant='secondary' onClick={() => setReviewing(false)}>
              Keep reviewing
            </Button>
            <Button
              disabled={!admin}
              onClick={() => {
                setData((previous) => ({
                  ...previous,
                  bases: previous.bases.map((row) =>
                    row.id === base.id
                      ? {
                          ...row,
                          reviewHistory: [
                            { periodKey: period.key, date: now(), actor: 'You' },
                            ...(row.reviewHistory ?? []).filter((review) => review.periodKey !== period.key)
                          ]
                        }
                      : row
                  )
                }));
                setReviewing(false);
                notify(`${period.label} synchronization review recorded.`);
              }}
            >
              Confirm review complete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
