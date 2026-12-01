import { describe, expect, it } from 'vitest';
import { versionDiff, comparableVersion } from '@@/prototypes/km/article/version-utils';
import { seed, submitArticle, resolveRequest } from '@@/prototypes/km/model';
import { pdfExample } from '@@/prototypes/km/article/pdf-example';
describe('stored version comparisons', () => {
  it('counts added and removed lines without counting unchanged text', () => {
    const diff = versionDiff('Keep\nOld\n', 'Keep\nNew\nExtra\n');
    expect(diff.added).toBe(2);
    expect(diff.removed).toBe(1);
    expect(diff.rows[0]).toEqual({ before: 'Keep', after: 'Keep', kind: 'same' });
  });
  it('does not treat a binary placeholder as extracted text', () => {
    const article = pdfExample();
    expect(
      comparableVersion(article, { revision: 3, date: '', content: 'Replacement file: test.pdf', format: 'PDF' })
    ).toBeFalsy();
    expect(comparableVersion(article, article.versions[0])).toBeTruthy();
  });
  it('retains earlier text formats when a document becomes PDF', () => {
    const state = seed();
    const article = state.articles[0];
    const next = submitArticle(
      state,
      { ...article, format: 'PDF', content: 'Replacement file: guide.pdf', size: 100 },
      'Immediate'
    );
    const stored = next.articles.find((item) => item.id === article.id)!;
    expect(stored.versions[0].format).toBe('TXT');
    expect(stored.versions.at(-1)?.format).toBe('PDF');
  });
  it('keeps approved future changes scheduled without applying their article content', () => {
    const state = seed();
    const source = state.articles[0];
    const request = submitArticle(state, { ...source, content: 'Future draft' }, 'Approval');
    request.activity[0].scheduledFor = new Date(Date.now() + 86400000).toISOString();
    const result = resolveRequest(request, request.activity[0].id, true);
    expect(result.activity[0].status).toBe('Scheduled');
    expect(result.articles[0].content).toBe(source.content);
  });
});
