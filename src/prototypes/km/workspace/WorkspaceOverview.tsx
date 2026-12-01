import { useState } from 'react';
import {
  ArrowRightIcon,
  ChatTextIcon,
  DatabaseIcon,
  PaperPlaneTiltIcon,
  SidebarSimpleIcon,
  SubtitlesSlashIcon,
  UploadSimpleIcon,
  WarningCircleIcon
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, XAxis } from 'recharts';
import { ChartContainer } from '@@/ui/primitives/chart';
import { ChartTooltip } from '@@/ui/primitives/chart';
import { ChartTooltipContent } from '@@/ui/primitives/chart';
import { Button } from '@@/ui/primitives/button';
import { Progress } from '@@/ui/primitives/progress';
import { Badge } from '@@/ui/primitives/badge';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { DataCard } from '@@/products/portal/modules/acgr/pages/home/components/DashboardCards/common/DataCard';
import { PageLayoutRightPanel } from '@@/ui/layouts/PageLayout/PageLayoutRightPanel';
import { Surface, StateChip } from '@@/prototypes/km/shared';
import { usePrototype, url } from '@@/prototypes/km/PrototypeContext';
import { formatBytes, timestamp, type Article, type KnowledgeBase } from '@@/prototypes/km/model';
import {
  sampleQueryAnalytics,
  currentSyncReview,
  syncReview,
  periodDates,
  type ReviewPeriod
} from '@@/prototypes/km/workspace/review-model';
import { cn } from '@@/lib/utils';
export type WorkspaceTab = 'overview' | 'articles' | 'sync' | 'changes' | 'settings';
export interface WorkspaceOverviewProps {
  base: KnowledgeBase;
  articles: Article[];
  period: ReviewPeriod;
  go: (tab: WorkspaceTab, extra?: Record<string, string>) => void;
  onReview: () => void;
  returnPath: string;
}
const number = (value: number) => value.toLocaleString('en-GB');
export function WorkspaceOverview({ base, articles, period, go, onReview, returnPath }: WorkspaceOverviewProps) {
  const { data, admin, setListContext } = usePrototype();
  const [prioritiesOpen, setPrioritiesOpen] = useState(true);
  const analytics = sampleQueryAnalytics(base.id, articles, period);
  const sync = syncReview(data.activity, base.id, period);
  const awaiting = data.activity.filter((job) => job.kbId === base.id && job.status === 'Awaiting approval');
  const scheduled = data.activity.filter((job) => job.kbId === base.id && job.status === 'Scheduled');
  const bytes = articles.reduce((sum, article) => sum + article.size, 0);
  const reviewed = currentSyncReview(base.reviewHistory, period, sync.jobs);
  const recent = sync.jobs.slice(0, 3);
  const used = base.storageLimit ? (bytes / base.storageLimit) * 100 : 0;
  const metrics = [
    {
      label: 'User Queries',
      value: number(analytics.total),
      icon: <ChatTextIcon />,
      description: 'Total user queries in the selected review period.'
    },
    {
      label: 'Answer Rate',
      value: `${analytics.coverage.toFixed(1)}%`,
      icon: <UploadSimpleIcon />,
      description: 'Percentage of queries answered in the selected review period.'
    },
    {
      label: 'Unanswered Queries',
      value: number(analytics.unanswered),
      icon: <SubtitlesSlashIcon />,
      description: 'Queries without an answer in the selected review period.'
    },
    {
      label: 'Average Response',
      value: `${analytics.latencySeconds.toFixed(2)} s`,
      icon: <PaperPlaneTiltIcon />,
      description: 'Average response time in the selected review period.'
    }
  ];
  return (
    <Surface className='min-h-full overflow-hidden'>
      <div
        className={cn(
          'grid min-w-0 flex-1',
          prioritiesOpen
            ? '@min-[1100px]:grid-cols-[minmax(0,1fr)_352px]'
            : '@min-[1100px]:grid-cols-[minmax(0,1fr)_48px]'
        )}
      >
        <div className='@container min-w-0 space-y-4 p-4'>
          <section aria-labelledby='query-performance-title'>
            <p className='mb-1 text-caption-read font-semibold uppercase'>Understanding Demand</p>
            <h2 id='query-performance-title' className='text-h4'>
              How customers use this knowledge
            </h2>
            <div className='my-4 grid grid-cols-2 gap-4 @min-[700px]:grid-cols-4'>
              {metrics.map((metric) => (
                <DataCard
                  key={metric.label}
                  icon={metric.icon}
                  label={metric.label}
                  value={<span className='text-h3 font-normal tabular-nums'>{metric.value}</span>}
                  className='h-[88px] w-full min-w-0 border-neutral-300'
                  info={
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant='ghost'
                          size='icon-xs'
                          className='size-3 min-w-3 shrink-0 p-0 text-action-primary'
                          aria-label={`About ${metric.label}`}
                        >
                          <WarningCircleIcon aria-hidden className='size-3' />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent className='max-w-64'>
                        {metric.description} Query telemetry is illustrative.
                      </TooltipContent>
                    </Tooltip>
                  }
                />
              ))}
            </div>
            <div className='border-y py-3'>
              <div
                role='img'
                aria-label={`Illustrative query trend for ${periodDates(period)}: ${number(analytics.total)} queries, ${number(analytics.unanswered)} unanswered.`}
              >
                <ChartContainer
                  className='h-44 w-full aspect-auto'
                  config={{
                    answered: { label: 'Answered', color: 'var(--action-primary-200)' },
                    unanswered: { label: 'Unanswered', color: 'var(--warning-500)' }
                  }}
                >
                  <BarChart accessibilityLayer data={analytics.points} barCategoryGap='25%'>
                    <XAxis dataKey='label' tickLine={false} axisLine={false} minTickGap={20} tickMargin={8} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey='answered' stackId='queries' fill='var(--color-answered)' isAnimationActive={false} />
                    <Bar
                      dataKey='unanswered'
                      stackId='queries'
                      fill='var(--color-unanswered)'
                      radius={[2, 2, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ChartContainer>
              </div>
            </div>
            <p className='sr-only'>Sample telemetry · {periodDates(period)}</p>
            <div className='mt-4 border-b pb-4'>
              <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
                <h3 className='text-xs font-semibold'>Questions worth improving</h3>
                <Button
                  variant='ghost'
                  size='xs'
                  onClick={() => go('articles', { sort: 'coverage', direction: 'asc' })}
                >
                  Review article performance
                  <ArrowRightIcon aria-hidden />
                </Button>
              </div>
              {analytics.gaps.length ? (
                <div className='divide-y'>
                  {analytics.gaps.slice(0, 2).map((gap) => (
                    <div key={gap.question} className='flex flex-wrap items-center justify-between gap-3 py-2'>
                      <div className='min-w-0 flex-1'>
                        <p className='text-sm font-semibold'>{gap.question}</p>
                        <p className='mt-1 text-xs text-body-secondary'>
                          {number(gap.queries)} unanswered queries · {gap.reason}
                        </p>
                      </div>
                      {gap.articleId && (
                        <Button variant='secondary' size='xs' asChild>
                          <Link onClick={() => setListContext(returnPath)} to={url(`/articles/${gap.articleId}`)}>
                            Review article
                          </Link>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className='py-4 text-sm text-body-secondary'>
                  Add articles to explore the sample query-performance scenario.
                </p>
              )}
            </div>
          </section>
          <div className='grid items-start gap-4 @min-[850px]:grid-cols-2'>
            <Surface>
              <section className='p-5' aria-labelledby='capacity-title'>
                <div className='mb-4 flex flex-wrap items-start justify-between gap-2'>
                  <div>
                    <p className='mb-2 flex items-center gap-2 text-caption-read uppercase tracking-wide text-body-secondary'>
                      <DatabaseIcon aria-hidden size={16} />
                      Content inventory
                    </p>
                    <h2 id='capacity-title' className='text-h4'>
                      Room to grow
                    </h2>
                  </div>
                  <Badge
                    variant={used >= 90 ? 'warning' : 'outline'}
                    className='border-transparent bg-neutral-100 text-body-primary'
                  >
                    {used >= 90 ? 'Capacity attention' : 'Within capacity'}
                  </Badge>
                </div>
                <div className='grid grid-cols-2 gap-5'>
                  <div>
                    <p className='text-h3 font-normal'>{formatBytes(bytes)}</p>
                    <p className='mt-1 text-sm text-body-secondary'>of {formatBytes(base.storageLimit)} storage</p>
                  </div>
                  <div>
                    <p className='text-h3 font-normal'>
                      {articles.length.toLocaleString()}
                      <span className='text-base text-body-secondary'> / {base.articleLimit.toLocaleString()}</span>
                    </p>
                    <p className='mt-1 text-sm text-body-secondary'>article slots used</p>
                  </div>
                </div>
                <Progress
                  value={Math.min(used, 100)}
                  max={100}
                  aria-label='Knowledge base storage used'
                  className='my-3 h-2'
                />
                <p className='text-sm text-body-secondary'>
                  {used < 0.1 ? 'Less than 0.1%' : `${used.toFixed(1)}%`} of the configured storage capacity is used.
                </p>
                <div className='mt-4 flex flex-wrap gap-2'>
                  {['TXT', 'HTML', 'PDF', 'DOCX'].map((format) => {
                    const count = articles.filter((article) => article.format === format).length;
                    return count ? (
                      <Badge key={format} variant='outline' className='border-transparent bg-neutral-100'>
                        {count} {format}
                      </Badge>
                    ) : null;
                  })}
                </div>
                <div className='mt-5 flex flex-wrap items-center gap-3 border-t pt-3'>
                  <Button
                    variant='secondary'
                    size='small'
                    onClick={() => go('articles', { sort: 'size', direction: 'desc' })}
                  >
                    Inspect largest articles
                  </Button>
                  <span className='text-xs text-body-secondary'>Current document sizes · Sample limits</span>
                </div>
              </section>
            </Surface>
            <Surface>
              <section className='flex h-full flex-col p-5' aria-labelledby='sync-review-title'>
                <div className='flex flex-wrap items-start justify-between gap-3'>
                  <div>
                    <p className='mb-2 text-caption-read uppercase tracking-wide text-body-secondary'>
                      Operational review · {period.label}
                    </p>
                    <h2 id='sync-review-title' className='text-h4'>
                      Synchronization at a glance
                    </h2>
                  </div>
                  <Badge variant={reviewed ? 'outline' : 'warning'}>
                    {reviewed ? 'Review complete' : 'Review pending'}
                  </Badge>
                </div>
                <div className='my-4 grid grid-cols-3 gap-3'>
                  <div>
                    <p className='text-h3 font-normal'>{sync.total}</p>
                    <p className='text-sm text-body-secondary'>runs in this period</p>
                  </div>
                  <div>
                    <p className='text-h3 font-normal text-action-primary'>{sync.succeeded}</p>
                    <p className='text-sm text-body-secondary'>successful runs</p>
                  </div>
                  <div>
                    <p className={cn('text-h3 font-normal', sync.failed ? 'text-error-600' : 'text-body-primary')}>
                      {sync.failed}
                    </p>
                    <p className='text-sm text-body-secondary'>runs with failures</p>
                  </div>
                </div>
                <div className='flex-1 divide-y border-t'>
                  {recent.length ? (
                    recent.map((job) => (
                      <div key={job.id} className='flex flex-wrap items-center gap-3 py-3'>
                        <StateChip card value={job.status} />
                        <span className='min-w-0 flex-1 text-sm'>{timestamp(job.date)}</span>
                        <Button variant='ghost' size='xs' onClick={() => go('sync', { job: job.id })}>
                          Inspect run
                          <ArrowRightIcon aria-hidden />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className='py-4 text-sm text-body-secondary'>
                      No synchronization runs were recorded for this review period.
                    </p>
                  )}
                </div>
                <div className='mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3'>
                  <p className='text-xs text-body-secondary'>
                    {reviewed
                      ? `Reviewed by ${reviewed.actor} · ${timestamp(reviewed.date)}`
                      : 'Reviewing a run does not certify AI retrieval readiness.'}
                  </p>
                  {admin && (
                    <Button variant='secondary' size='small' onClick={onReview} disabled={Boolean(reviewed)}>
                      {reviewed ? 'Period reviewed' : 'Mark period reviewed'}
                    </Button>
                  )}
                </div>
              </section>
            </Surface>
          </div>
        </div>
        <PageLayoutRightPanel className='min-w-0 bg-surface-subtle border-t border-neutral-300 @min-[1100px]:border-t-0 @min-[1100px]:border-l'>
          <section aria-label='Review priorities'>
            <div className='flex min-h-8 items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-4 py-2'>
              {prioritiesOpen && <h2 className='text-caption-read-lg font-semibold uppercase'>Priorities</h2>}
              <Button
                variant='ghost'
                size='icon-xs'
                aria-label={prioritiesOpen ? 'Collapse priorities' : 'Expand priorities'}
                aria-expanded={prioritiesOpen}
                aria-controls='workspace-priorities'
                onClick={() => setPrioritiesOpen(!prioritiesOpen)}
              >
                <SidebarSimpleIcon aria-hidden />
              </Button>
            </div>
            {prioritiesOpen && (
              <div id='workspace-priorities'>
                <div className='space-y-3 border-b border-neutral-300 bg-surface-section p-4'>
                  <Button
                    variant='ghost'
                    size={null}
                    className='h-auto w-full justify-between p-0 text-left text-sm font-semibold'
                    onClick={() => go('articles', { sort: 'coverage', direction: 'asc' })}
                  >
                    Close content gaps
                    <ArrowRightIcon aria-hidden />
                  </Button>
                  <p className='text-xs text-neutral-500'>
                    Use recurring questions to decide which articles need clearer answers.
                  </p>
                  <Button
                    variant='ghost'
                    size='xs'
                    className='h-auto p-0'
                    onClick={() => go('articles', { sort: 'coverage', direction: 'asc' })}
                  >
                    Review content performance
                  </Button>
                  <div>
                    <Badge variant='warning' className='border-transparent text-body-primary'>
                      {analytics.gaps.length} Topics
                    </Badge>
                  </div>
                </div>
                <div className='space-y-3 border-b border-neutral-300 bg-surface-section p-4'>
                  <Button
                    variant='ghost'
                    size={null}
                    className='h-auto w-full justify-between p-0 text-left text-sm font-semibold'
                    onClick={() => go('sync')}
                  >
                    Review synchronization
                    <ArrowRightIcon aria-hidden />
                  </Button>
                  <p className='text-xs text-neutral-500'>
                    {sync.failed
                      ? `${sync.failed} run(s) need investigation.`
                      : reviewed
                        ? 'This period’s activity has been reviewed.'
                        : 'This period’s activity is ready for your review.'}
                  </p>
                  <Button variant='ghost' size='xs' className='h-auto p-0' onClick={() => go('sync')}>
                    Inspect {sync.total} sync run{sync.total === 1 ? '' : 's'}
                  </Button>
                </div>
                <div className='space-y-3 border-b border-neutral-300 bg-surface-section p-4'>
                  <Button
                    variant='ghost'
                    size={null}
                    className={cn(
                      'h-auto w-full justify-between p-0 text-left text-sm font-semibold',
                      !awaiting.length && 'text-caylent-green-400'
                    )}
                    onClick={() => go('changes', awaiting.length ? { status: 'Awaiting approval' } : {})}
                  >
                    Act on change requests
                    <ArrowRightIcon aria-hidden />
                  </Button>
                  <p className='text-xs text-neutral-500'>
                    {awaiting.length
                      ? 'Review proposed changes and approve or reject them.'
                      : 'No requests are awaiting approval.'}
                    {scheduled.length > 0 && ` ${scheduled.length} change(s) are scheduled.`}
                  </p>
                  <Button
                    variant='ghost'
                    size='xs'
                    className={cn('h-auto p-0', !awaiting.length && 'text-caylent-green-400')}
                    onClick={() => go('changes', awaiting.length ? { status: 'Awaiting approval' } : {})}
                  >
                    {awaiting.length ? 'Review open requests' : 'Open request history'}
                  </Button>
                  <div>
                    <Badge
                      variant={awaiting.length ? 'warning' : 'outline'}
                      className={cn('border-transparent text-body-primary', !awaiting.length && 'bg-neutral-100')}
                    >
                      {awaiting.length} Open
                    </Badge>
                  </div>
                </div>
                <div className='flex flex-wrap items-center justify-between gap-2 p-4 text-caption-read'>
                  <span>Review owner: {base.reviewOwner || base.tags.Owner || 'Not assigned'}</span>
                  <Button variant='ghost' size='xs' className='h-auto p-0' onClick={() => go('settings')}>
                    Manage review settings
                  </Button>
                </div>
              </div>
            )}
          </section>
        </PageLayoutRightPanel>
      </div>
    </Surface>
  );
}
