import { useState } from 'react';
import { Table } from '@@/ui/primitives/table';
import { TableHeader } from '@@/ui/primitives/table';
import { TableHead } from '@@/ui/primitives/table';
import { TableBody } from '@@/ui/primitives/table';
import { TableRow } from '@@/ui/primitives/table';
import { TableCell } from '@@/ui/primitives/table';
import { Button } from '@@/ui/primitives/button';
import { Badge } from '@@/ui/primitives/badge';
import { Choice } from '@@/prototypes/km/components';
import { formatBytes, revision, timestamp, type Article, type Version } from '@@/prototypes/km/model';
import { comparableVersion, versionDiff } from '@@/prototypes/km/article/version-utils';
import { cn } from '@@/lib/utils';

export function ArticleVersionHistory({ article, onView }: { article: Article; onView: (version: Version) => void }) {
  return (
    <div className='overflow-hidden rounded-md border'>
      <Table>
        <TableHeader className='bg-surface-subtle'>
          <TableRow>
            {['Version', 'Saved', 'Size', 'Change', 'Actions'].map((text) => (
              <TableHead key={text} className='text-caption-read uppercase'>
                {text}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...article.versions].reverse().map((version) => (
            <TableRow
              key={version.revision}
              className='border-b border-neutral-100 even:bg-neutral-50 hover:bg-neutral-100'
            >
              <TableCell>
                <p className='font-semibold'>v{version.revision}</p>
                {version.revision === revision(article) && (
                  <Badge className='mt-1 bg-action-primary-100 text-body-primary'>Current</Badge>
                )}
              </TableCell>
              <TableCell>
                {timestamp(version.date)}
                <p className='text-xs text-body-secondary'>{version.author ?? 'Author not recorded'}</p>
              </TableCell>
              <TableCell>
                {version.size !== undefined
                  ? formatBytes(version.size)
                  : version.revision === revision(article) && article.size
                    ? formatBytes(article.size)
                    : 'Not recorded'}
              </TableCell>
              <TableCell>{version.change ?? (version.revision === 1 ? 'Uploaded' : 'Updated')}</TableCell>
              <TableCell>
                <Button
                  type='button'
                  variant='ghost'
                  size='xs'
                  onClick={() => onView(version)}
                  aria-label={`View version ${version.revision}`}
                >
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

/** Line comparison uses stored text only; it never invents extracted text for unavailable binary versions. */
export function ArticleVersionCompare({ article }: { article: Article }) {
  const [before, setBefore] = useState(article.versions.at(-2)?.revision ?? 0);
  const [after, setAfter] = useState(article.versions.at(-1)?.revision ?? 0);
  const left = article.versions.find((v) => v.revision === before),
    right = article.versions.find((v) => v.revision === after);
  if (article.versions.length < 2)
    return (
      <p className='rounded-md border p-5 text-sm text-body-secondary'>
        Save at least two versions to compare their content.
      </p>
    );
  const available = left && right && comparableVersion(article, left) && comparableVersion(article, right);
  const diff = available ? versionDiff(left.content, right.content) : null;
  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-end gap-3'>
        <div className='space-y-1'>
          <p className='text-xs'>Base version</p>
          <Choice
            label='Base version'
            value={String(before)}
            onChange={(v) => setBefore(Number(v))}
            options={article.versions
              .filter((v) => v.revision !== after)
              .map((v) => ({ value: String(v.revision), label: `v${v.revision}` }))}
          />
        </div>
        <div className='space-y-1'>
          <p className='text-xs'>Compare to</p>
          <Choice
            label='Compare to'
            value={String(after)}
            onChange={(v) => setAfter(Number(v))}
            options={article.versions
              .filter((v) => v.revision !== before)
              .map((v) => ({
                value: String(v.revision),
                label: `v${v.revision}${v.revision === revision(article) ? ' (current)' : ''}`
              }))}
          />
        </div>
        {diff && (
          <p role='status' className='pb-2 text-sm font-semibold'>
            +{diff.added} added, −{diff.removed} removed
          </p>
        )}
      </div>
      {diff ? (
        <>
          <div className='overflow-hidden rounded-md border'>
            <Table className='table-fixed'>
              <TableHeader className='bg-surface-subtle'>
                <TableRow>
                  <TableHead>Version {before}</TableHead>
                  <TableHead>Version {after}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {diff.rows.map((row, index) => (
                  <TableRow key={index} className='hover:bg-transparent'>
                    <TableCell
                      className={cn(
                        'w-1/2 border-r py-1 whitespace-pre-wrap break-words',
                        row.kind === 'removed' && 'bg-error-100'
                      )}
                    >
                      <span className='mr-2 inline-block w-2' aria-hidden>
                        {row.kind === 'removed' ? '−' : ''}
                      </span>
                      {row.before}
                    </TableCell>
                    <TableCell
                      className={cn(
                        'w-1/2 py-1 whitespace-pre-wrap break-words',
                        row.kind === 'added' && 'bg-action-primary-100'
                      )}
                    >
                      <span className='mr-2 inline-block w-2' aria-hidden>
                        {row.kind === 'added' ? '+' : ''}
                      </span>
                      {row.after}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className='text-xs text-body-secondary'>
            Red “−” lines were removed; green “+” lines were added.{' '}
            {left?.samplePdf || right?.samplePdf
              ? 'Line comparison of the bundled sample document text.'
              : 'Line comparison of stored document text.'}
          </p>
        </>
      ) : (
        <p className='rounded-md border bg-surface-subtle p-5 text-sm'>
          Extracted text is unavailable for one or both binary versions. View each version in Version History to inspect
          any file retained in this session.
        </p>
      )}
    </div>
  );
}
