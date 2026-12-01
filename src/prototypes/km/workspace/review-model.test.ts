import { describe, expect, it } from 'vitest';
import { seed } from '@@/prototypes/km/model';
import {
  currentSyncReview,
  inPeriod,
  periodDates,
  reviewPeriod,
  sampleQueryAnalytics,
  syncReview
} from '@@/prototypes/km/workspace/review-model';
describe('KB review periods', () => {
  it('uses calendar quarters, two-month windows and years', () => {
    expect(reviewPeriod('quarterly').start.toISOString()).toBe('2026-10-01T00:00:00.000Z');
    expect(reviewPeriod('bimonthly').start.toISOString()).toBe('2026-11-01T00:00:00.000Z');
    expect(reviewPeriod('annual').start.toISOString()).toBe('2026-01-01T00:00:00.000Z');
    expect(reviewPeriod('bimonthly').end.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });
  it('does not count dates outside the period or after the report cutoff', () => {
    const period = reviewPeriod('quarterly');
    expect(inPeriod('2026-09-30T23:59:59Z', period)).toBe(false);
    expect(inPeriod('2026-10-01T00:00:00Z', period)).toBe(true);
    expect(inPeriod('2026-11-25T00:00:00Z', period)).toBe(false);
  });
  it('aggregates only the selected KB’s actual recorded synchronization jobs', () => {
    const state = seed();
    const summary = syncReview(state.activity, 'support', reviewPeriod('annual'));
    expect(summary.total).toBe(1);
    expect(summary.failed).toBe(0);
    expect(summary.jobs.every((job) => job.kbId === 'support' && job.kind === 'Synchronization')).toBe(true);
    expect(syncReview(state.activity, 'escalation', reviewPeriod('annual')).failedItems).toBe(1);
  });
  it('reopens a reviewed period when a newer sync job arrives', () => {
    const state = seed();
    const period = reviewPeriod('quarterly');
    const jobs = syncReview(state.activity, 'support', period).jobs;
    const review = { periodKey: period.key, date: '2026-11-20T09:00:00Z', actor: 'You' };
    expect(currentSyncReview([review], period, jobs)).toEqual(review);
    expect(
      currentSyncReview([review], period, [...jobs, { ...jobs[0], id: 'new-job', date: '2026-11-23T09:00:00Z' }])
    ).toBeUndefined();
  });
});
describe('illustrative query analytics', () => {
  it('changes the query totals with the period and keeps the breakdown consistent', () => {
    const articles = seed().articles.filter((article) => article.kbId === 'support');
    const quarter = sampleQueryAnalytics('support', articles, reviewPeriod('quarterly'));
    const annual = sampleQueryAnalytics('support', articles, reviewPeriod('annual'));
    const pair = sampleQueryAnalytics('support', articles, reviewPeriod('bimonthly'));
    expect(annual.total).toBeGreaterThan(quarter.total);
    expect(quarter.total).toBeGreaterThan(pair.total);
    expect(quarter.answered + quarter.unanswered).toBe(quarter.total);
    expect(Object.values(quarter.insights).reduce((sum, article) => sum + article.queries, 0)).toBe(quarter.total);
    expect(quarter.points.reduce((sum, point) => sum + point.queries, 0)).toBe(quarter.total);
  });
  it('does not invent query answers for an empty KB', () => {
    expect(sampleQueryAnalytics('empty', [], reviewPeriod('quarterly')).total).toBe(0);
  });
  it('shows an ordered range and no sample queries after the reporting cutoff', () => {
    const period = {
      key: 'range-future',
      label: 'Custom range',
      start: new Date('2026-11-25T00:00:00Z'),
      end: new Date('2026-11-26T00:00:00Z'),
      through: new Date('2026-11-24T23:59:59.999Z')
    };
    const report = sampleQueryAnalytics('support', seed().articles, period);
    expect(periodDates(period)).toBe('25 Nov – 25 Nov 2026');
    expect(report.total).toBe(0);
    expect(report.coverage).toBe(0);
    expect(report.gaps).toEqual([]);
    expect(syncReview(seed().activity, 'support', period).total).toBe(0);
  });
  it('keeps article answer rates within bounds for large inventories', () => {
    const article = seed().articles[0];
    const articles = Array.from({ length: 100 }, (_, index) => ({ ...article, id: String(index) }));
    const report = sampleQueryAnalytics('support', articles, reviewPeriod('annual'));
    expect(Object.values(report.insights).every((row) => row.coverage >= 0 && row.coverage <= 100)).toBe(true);
  });
});
