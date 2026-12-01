import { diffLines } from 'diff';
import type { Article, Version } from '@@/prototypes/km/model';
export function comparableVersion(article: Article, version: Version) {
  const format = version.format ?? article.format;
  return version.samplePdf || format === 'TXT' || format === 'HTML';
}
export function versionDiff(before: string, after: string) {
  const rows = diffLines(before, after).flatMap((part) => {
    const lines = part.value.replace(/\n$/, '').split('\n');
    return lines.map((line) => ({
      before: part.added ? '' : line,
      after: part.removed ? '' : line,
      kind: part.added ? ('added' as const) : part.removed ? ('removed' as const) : ('same' as const)
    }));
  });
  return {
    rows,
    added: rows.filter((row) => row.kind === 'added').length,
    removed: rows.filter((row) => row.kind === 'removed').length
  };
}
