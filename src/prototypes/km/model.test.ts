import { describe, expect, it } from 'vitest';
import { resolveRequest, saveArticle, seed, synchronize } from '@@/prototypes/km/model';

describe('KM prototype workflows', () => {
  it('keeps a proposed article change separate from effective content until approval', () => {
    const initial = seed();
    const proposal = { ...initial.articles[0], content: 'Proposed new guidance' };
    const pending = saveArticle(initial, proposal, true);
    expect(pending.articles[0].content).toBe(initial.articles[0].content);
    expect(pending.activity[0].status).toBe('Awaiting approval');
    const applied = resolveRequest(pending, pending.activity[0].id, true);
    expect(applied.articles[0].content).toBe('Proposed new guidance');
    expect(applied.articles[0].versions).toHaveLength(3);
    expect(applied.activity[0].status).toBe('Applied');
  });
  it('rejects a request without changing the article', () => {
    const initial = seed();
    const result = resolveRequest(initial, 'request-1', false);
    expect(result.articles).toEqual(initial.articles);
    expect(result.activity[0].status).toBe('Rejected');
  });
  it('keeps synchronization independent of saved content and approval requests', () => {
    const initial = seed();
    const pending = saveArticle(initial, { ...initial.articles[0], content: 'Pending' }, true);
    const synced = synchronize(pending, 'support', false);
    expect(synced.articles).toEqual(pending.articles);
    expect(synced.activity.find((a) => a.id === pending.activity[0].id)?.status).toBe('Awaiting approval');
    expect(synced.activity[0].success).toBe(3);
  });
  it('preserves last successful sync on failure and reports the failed item', () => {
    const initial = seed();
    const failed = synchronize(initial, 'support', true);
    expect(failed.bases[0].lastSync).toBe(initial.bases[0].lastSync);
    expect(failed.activity[0].status).toBe('Partial failure');
    expect(failed.activity[0].failures).toHaveLength(1);
    expect(failed.activity[0].success).toBe(2);
  });
  it('does not expose a new article before its creation request is approved', () => {
    const initial = seed();
    const article = { ...initial.articles[0], id: 'new-article', versions: [] };
    const pending = saveArticle(initial, article, true);
    expect(pending.articles.some((a) => a.id === article.id)).toBe(false);
    const applied = resolveRequest(pending, pending.activity[0].id, true);
    expect(applied.articles.find((a) => a.id === article.id)?.versions).toHaveLength(1);
  });
});

describe('refined prototype data contracts', () => {
  it('retains key:value tags through a governed edit', async () => {
    const { submitArticle } = await import('@@/prototypes/km/model');
    const state = seed();
    const article = { ...state.articles[0], tags: { Priority: 'High', Audience: 'Internal' } };
    const pending = submitArticle(state, article, 'Approval');
    expect(pending.articles[0].tags).toEqual(state.articles[0].tags);
    const applied = resolveRequest(pending, pending.activity[0].id, true);
    expect(applied.articles[0].tags).toEqual({ Priority: 'High', Audience: 'Internal' });
  });
  it('schedules a proposed change without making it effective', async () => {
    const { submitArticle } = await import('@@/prototypes/km/model');
    const state = seed();
    const pending = submitArticle(state, { ...state.articles[0], content: 'Scheduled content' }, 'Scheduled');
    expect(pending.articles[0].content).toBe(state.articles[0].content);
    expect(pending.activity[0].status).toBe('Scheduled');
    expect(pending.activity[0].scheduledFor).toBeDefined();
  });
  it('approves KB settings and article deletion through their distinct requests', () => {
    const state = seed();
    const kbRequest = {
      ...state.activity[0],
      id: 'kb-update',
      articleId: undefined,
      kbId: state.bases[0].id,
      proposed: undefined,
      proposedBase: { ...state.bases[0], name: 'Updated workspace' }
    };
    const changed = resolveRequest({ ...state, activity: [kbRequest, ...state.activity] }, 'kb-update', true);
    expect(changed.bases[0].name).toBe('Updated workspace');
    const deleteRequest = {
      ...state.activity[0],
      id: 'delete',
      articleId: state.articles[0].id,
      proposed: undefined,
      deletion: true
    };
    const deleted = resolveRequest({ ...state, activity: [deleteRequest, ...state.activity] }, 'delete', true);
    expect(deleted.articles.some((article) => article.id === state.articles[0].id)).toBe(false);
  });
  it('renames duplicate uploads while preserving their extension', async () => {
    const { uniqueArticleName } = await import('@@/prototypes/km/model');
    expect(uniqueArticleName('guide.pdf', new Set(['guide.pdf', 'guide (2).pdf']))).toBe('guide (3).pdf');
  });
});
