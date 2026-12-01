import type { Activity, Article } from '@@/prototypes/km/model';
export type ReviewCadence = 'quarterly' | 'bimonthly' | 'annual';
export const ANALYTICS_AS_OF = new Date('2026-11-24T23:59:59.999Z');
export const CADENCES = [
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'bimonthly', label: 'Every two months' },
  { value: 'annual', label: 'Annual' }
];
export interface ReviewPeriod {
  key: string;
  label: string;
  start: Date;
  end: Date;
  through: Date;
}
const dateLabel = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export function reviewPeriod(cadence: ReviewCadence, asOf = ANALYTICS_AS_OF): ReviewPeriod {
  const year = asOf.getUTCFullYear();
  const month = asOf.getUTCMonth();
  const span = cadence === 'annual' ? 12 : cadence === 'quarterly' ? 3 : 2;
  const first = Math.floor(month / span) * span;
  const start = new Date(Date.UTC(year, first, 1));
  const end = new Date(Date.UTC(year, first + span, 1));
  return {
    key: `${cadence}-${year}-${first}`,
    label:
      cadence === 'annual'
        ? String(year)
        : cadence === 'quarterly'
          ? `Q${Math.floor(first / 3) + 1} ${year}`
          : `${dateLabel(start)} – ${dateLabel(new Date(end.getTime() - 1))} ${year}`,
    start,
    end,
    through: new Date(Math.min(end.getTime() - 1, asOf.getTime()))
  };
}
export const inPeriod = (date: string, period: ReviewPeriod) => {
  const time = Date.parse(date);
  return time >= period.start.getTime() && time <= period.through.getTime();
};
export const periodDates = (period: ReviewPeriod) => {
  const through = period.through < period.start ? new Date(period.end.getTime() - 1) : period.through;
  return `${dateLabel(period.start)} – ${dateLabel(through)} ${through.getUTCFullYear()}`;
};
export interface QueryPoint {
  label: string;
  queries: number;
  unanswered: number;
  answered: number;
}
export interface ArticleInsight {
  queries: number;
  coverage: number;
}
export interface QueryGap {
  question: string;
  queries: number;
  reason: string;
  articleId?: string;
}
/** Invented query telemetry for design exploration. It is never inferred from sync or article state. */
export function sampleQueryAnalytics(kbId: string, articles: Article[], period: ReviewPeriod) {
  if (!articles.length || period.start > period.through)
    return {
      total: 0,
      answered: 0,
      unanswered: 0,
      coverage: 0,
      latencySeconds: 0,
      points: [] as QueryPoint[],
      insights: {} as Record<string, ArticleInsight>,
      gaps: [] as QueryGap[]
    };
  const hash = Array.from(kbId).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const buckets = new Map<string, QueryPoint>();
  let total = 0;
  let answered = 0;
  let latencyWeight = 0;
  for (let time = period.start.getTime(); time <= period.through.getTime(); time += 86400000) {
    const date = new Date(time);
    const day = Math.floor(time / 86400000);
    const count = 49 + ((day * 17 + hash) % 57);
    const misses = Math.round(count * (0.065 + ((day + hash) % 7) / 100));
    const bucketDate =
      period.end.getTime() - period.start.getTime() > 100 * 86400000
        ? new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1))
        : new Date(Math.max(period.start.getTime(), time - ((date.getUTCDay() + 6) % 7) * 86400000));
    const key = bucketDate.toISOString();
    const bucket = buckets.get(key) ?? {
      label: bucketDate.toLocaleDateString('en-GB', {
        day: period.end.getTime() - period.start.getTime() > 100 * 86400000 ? undefined : 'numeric',
        month: 'short',
        timeZone: 'UTC'
      }),
      queries: 0,
      unanswered: 0,
      answered: 0
    };
    bucket.queries += count;
    bucket.unanswered += misses;
    bucket.answered += count - misses;
    buckets.set(key, bucket);
    total += count;
    answered += count - misses;
    latencyWeight += count * (1100 + ((day + hash) % 9) * 65);
  }
  const insights: Record<string, ArticleInsight> = {};
  const denominator = articles.reduce((sum, _a, index) => sum + index + 1, 0);
  const weightedIndex = articles.reduce((sum, _article, index) => sum + index * (index + 1), 0) / denominator;
  let assigned = 0;
  articles.forEach((article, index) => {
    const queries = index === articles.length - 1 ? total - assigned : Math.round((total * (index + 1)) / denominator);
    assigned += queries;
    insights[article.id] = {
      queries,
      coverage:
        Math.round(
          ((total ? (answered / total) * 100 : 0) + ((index - weightedIndex) / Math.max(1, articles.length - 1)) * 8) *
            10
        ) / 10
    };
  });
  const gaps: QueryGap[] = articles.length
    ? kbId === 'support'
      ? [
          {
            question: 'How can I recover access without my old phone?',
            reason: 'Recovery steps need more detail',
            articleId: articles.find((a) => a.id === 'mfa')?.id ?? articles[0].id,
            queries: Math.max(1, Math.round((total - answered) * 0.37))
          },
          {
            question: 'Why does my password reset link keep expiring?',
            reason: 'Troubleshooting guidance is incomplete',
            articleId: articles.find((a) => a.id === 'reset')?.id ?? articles[0].id,
            queries: Math.max(1, Math.round((total - answered) * 0.26))
          },
          {
            question: 'Can someone unlock my account immediately?',
            reason: 'Clarify the escalation criteria',
            articleId: articles.find((a) => a.id === 'locked')?.id ?? articles[0].id,
            queries: Math.max(1, Math.round((total - answered) * 0.18))
          }
        ]
      : articles.slice(0, 3).map((article, index) => ({
          question: `What should I do when “${article.name.toLowerCase()}” does not resolve my issue?`,
          reason: 'Add a clear exception or next step',
          articleId: article.id,
          queries: Math.max(1, Math.round((total - answered) * (0.35 - index * 0.08)))
        }))
    : [];
  return {
    total,
    answered,
    unanswered: total - answered,
    coverage: total ? (answered / total) * 100 : 0,
    latencySeconds: total ? latencyWeight / total / 1000 : 0,
    points: [...buckets.values()],
    insights,
    gaps
  };
}
export function syncReview(activity: Activity[], kbId: string, period: ReviewPeriod) {
  const jobs = activity
    .filter((job) => job.kbId === kbId && job.kind === 'Synchronization' && inPeriod(job.date, period))
    .sort((a, b) => b.date.localeCompare(a.date));
  return {
    jobs,
    total: jobs.length,
    succeeded: jobs.filter((job) => job.status === 'Succeeded').length,
    failed: jobs.filter((job) => job.status === 'Partial failure').length,
    failedItems: jobs.reduce((sum, job) => sum + (job.failures?.length ?? 0), 0)
  };
}

export function currentSyncReview(
  history: { periodKey: string; date: string; actor: string }[] | undefined,
  period: ReviewPeriod,
  jobs: Activity[]
) {
  const review = history?.find((entry) => entry.periodKey === period.key);
  return review && !jobs.some((job) => Date.parse(job.date) > Date.parse(review.date)) ? review : undefined;
}
