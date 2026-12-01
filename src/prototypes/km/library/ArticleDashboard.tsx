import { CloudCheckIcon, ClockIcon, ArrowUpRightIcon } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { Button } from '@@/ui/primitives/button';
import { url } from '@@/prototypes/km/PrototypeContext';
import { cn } from '@@/lib/utils';
import { pendingRequests } from '@@/prototypes/km/model';
import { Surface, StateChip } from '@@/prototypes/km/shared';
import { Progress } from '@@/ui/primitives/progress';
import { formatBytes, timestamp, type Article, type KnowledgeBase, type PrototypeState } from '@@/prototypes/km/model';

/** Capacity follows the KB scope, not the current search or loaded page of rows. */
export function articleInventory(articles: Article[]) {
  let bytes = 0;
  let files = 0;
  let unknownHistory = false;
  for (const article of articles) {
    files += Math.max(1, article.versions.length);
    bytes += article.size;
    for (const version of article.versions.slice(0, -1)) {
      const format = version.format ?? article.format;
      if (version.size !== undefined) bytes += version.size;
      else if (format === 'TXT' || format === 'HTML') bytes += new Blob([version.content]).size;
      else unknownHistory = true;
    }
  }
  return { bytes, files, unknownHistory };
}
export function ArticleDashboard({
  articles,
  bases,
  activity,
  variant = 'articles',
  failedBase = ''
}: {
  articles: Article[];
  bases: KnowledgeBase[];
  activity: PrototypeState['activity'];
  variant?: 'articles' | 'knowledge-bases';
  failedBase?: string;
}) {
  const knowledgeBases = variant === 'knowledge-bases';
  const attention = bases.filter(
    (base) =>
      base.id === failedBase ||
      pendingRequests({ articles, bases, activity }, base.id).length ||
      activity.find((job) => job.kind === 'Synchronization' && job.kbId === base.id)?.status === 'Partial failure' ||
      !base.lastSync
  ).length;
  const { bytes, files, unknownHistory } = articleInventory(articles);
  const slots = bases.reduce((sum, base) => sum + base.articleLimit, 0);
  const storage = bases.reduce((sum, base) => sum + base.storageLimit, 0);
  const pending = articles.filter((article) => article.syncState === 'Not confirmed').length;
  const jobs = activity.filter((job) => job.kind === 'Synchronization' && bases.some((base) => base.id === job.kbId));
  const latest = jobs[0];
  const lastSync = bases
    .map((base) => base.lastSync)
    .filter((date): date is string => Boolean(date))
    .sort()
    .at(-1);
  const state =
    latest?.status === 'Partial failure'
      ? 'Partial failure'
      : pending
        ? 'Changes pending'
        : (latest?.status ?? 'Never synced');
  return (
    <section
      aria-label={knowledgeBases ? 'Knowledge base overview' : 'Article capacity and synchronization'}
      className={cn(
        'grid shrink-0 gap-4 bg-surface-subtle p-4 @min-[450px]:grid-cols-2',
        knowledgeBases
          ? '@min-[800px]:grid-cols-4 @min-[1100px]:grid-cols-[176px_176px_176px_216px_minmax(260px,1fr)]'
          : 'mb-4 @min-[1000px]:grid-cols-[176px_176px_216px_293px]'
      )}
    >
      {knowledgeBases && (
        <Surface>
          <div className='flex min-h-[90px] flex-1 flex-col p-2'>
            <h3 className='text-xs font-semibold'>Knowledge Bases</h3>
            <p className='whitespace-nowrap text-h4'>{bases.length} of 10 slots used</p>
            <p className='mt-auto text-xs text-body-secondary'>{Math.max(0, 10 - bases.length)} slots left</p>
            <Progress
              aria-label='Knowledge base slots used'
              value={bases.length}
              max={10}
              className='mt-1 h-0.5 shrink-0 appearance-none [&::-webkit-progress-value]:bg-warning-400 [&::-moz-progress-bar]:bg-warning-400'
            />
          </div>
        </Surface>
      )}
      <Surface>
        <div className='flex min-h-[90px] flex-1 flex-col p-2'>
          <h3 className='text-xs font-semibold'>Articles</h3>
          <p className={cn(knowledgeBases ? 'text-h3' : 'text-h2', 'font-normal')}>
            {articles.length.toLocaleString()}
          </p>
          <p className='mt-auto text-xs text-body-secondary'>
            {Math.max(0, slots - articles.length).toLocaleString()} slots left
          </p>
          <Progress
            aria-label='Article slots used'
            value={articles.length}
            max={Math.max(1, slots)}
            className='mt-1 h-0.5 shrink-0 appearance-none [&::-webkit-progress-value]:bg-warning-400 [&::-moz-progress-bar]:bg-warning-400'
          />
        </div>
      </Surface>
      <Surface>
        <div
          className='flex min-h-[90px] flex-1 flex-col p-2'
          title={
            unknownHistory
              ? 'Historical binary sizes are unavailable; storage shows recorded sizes only.'
              : 'Current files and recorded text/HTML versions.'
          }
        >
          <h3 className='text-xs font-semibold'>Storage (All Versions)</h3>
          <p className={cn(knowledgeBases ? 'text-h3' : 'text-h2', 'font-normal')}>{files.toLocaleString()} Files</p>
          <p className='mt-auto text-xs text-body-secondary'>
            {formatBytes(bytes)} of {formatBytes(storage)}
            {unknownHistory ? ' · recorded' : ''}
          </p>
          <Progress
            aria-label='Recorded storage used'
            value={bytes}
            max={Math.max(1, storage)}
            className='mt-1 h-0.5 shrink-0 appearance-none [&::-webkit-progress-value]:bg-warning-400 [&::-moz-progress-bar]:bg-warning-400'
          />
        </div>
      </Surface>
      <Surface>
        <div className='flex min-h-[90px] flex-1 flex-col p-2'>
          <h3 className='text-xs font-semibold'>Unsynced Changes</h3>
          <p className={cn(knowledgeBases ? 'text-h3' : 'text-h2', 'font-normal')}>{pending} articles</p>
          <p className='mt-auto text-xs font-semibold'>Saved locally.</p>
          <p className='text-xs text-body-secondary'>Connect availability is not confirmed.</p>
        </div>
      </Surface>
      {knowledgeBases ? (
        <Surface className='@min-[450px]:col-span-2 @min-[800px]:col-span-4 @min-[1100px]:col-span-1'>
          <div className='flex min-h-[90px] flex-col justify-between gap-3 p-2'>
            <div>
              <h3 className='text-caption-read-lg font-semibold uppercase'>Needs attention</h3>
              <p className='mt-1 text-sm'>
                {attention} knowledge bases have pending requests, failed runs or no recorded successful sync.
              </p>
            </div>
            <Button asChild type='button' variant='ghost' size='xs' className='w-fit p-0'>
              <Link to={url('/activity')}>
                <ArrowUpRightIcon aria-hidden />
                View Sync Activity
              </Link>
            </Button>
          </div>
        </Surface>
      ) : (
        <Surface>
          <div className='flex min-h-[90px] flex-1 flex-col justify-between gap-2 p-2'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <h3 className='text-caption-read font-semibold uppercase'>Sync to Connect</h3>
              <StateChip value={state} />
            </div>
            <div className='space-y-1 text-xs'>
              <p className='flex items-center gap-1'>
                <CloudCheckIcon aria-hidden size={16} />
                <strong>Last successful sync:</strong>
                <span className='text-body-secondary'>{timestamp(lastSync)}</span>
              </p>
              <p className='flex items-center gap-1'>
                <ClockIcon aria-hidden size={16} />
                <strong>Last attempt:</strong>
                <span className='text-body-secondary'>
                  {latest ? `${timestamp(latest.date)} · ${latest.status}` : 'No recorded attempt'}
                </span>
              </p>
            </div>
          </div>
        </Surface>
      )}
    </section>
  );
}
