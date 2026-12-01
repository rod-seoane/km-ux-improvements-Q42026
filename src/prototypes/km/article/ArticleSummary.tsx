import { useState } from 'react';
import { SparkleIcon, ArrowsClockwiseIcon, CaretDownIcon, InfoIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { Surface } from '@@/prototypes/km/shared';
import { timestamp, revision, type Article } from '@@/prototypes/km/model';
import { meetsSummaryMinimum, SUMMARY_MIN_CHARACTERS, summaryCharacterCount } from '@@/prototypes/km/article/summary';

/** Summaries refer to saved content; draft edits never silently change their source version. */
export function ArticleSummary({
  article,
  editable,
  dirty,
  creating,
  onGenerate
}: {
  article: Article;
  editable: boolean;
  dirty: boolean;
  creating: boolean;
  onGenerate: () => void;
}) {
  const [open, setOpen] = useState(true);
  const textAvailable = ['TXT', 'HTML'].includes(article.format) || article.samplePdf;
  const enabled = !creating && !dirty && editable && textAvailable && meetsSummaryMinimum(article.content);
  const explanation = creating
    ? 'Save the article before generating a summary.'
    : dirty
      ? 'Save or discard your edits before generating a summary.'
      : !textAvailable
        ? 'Extracted text is unavailable for this document.'
        : !meetsSummaryMinimum(article.content)
          ? `${SUMMARY_MIN_CHARACTERS} saved characters are required. This article has ${summaryCharacterCount(article.content)}.`
          : undefined;
  const title = (
    <h2>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type='button'
            variant='ghost'
            size={null}
            className='h-6 gap-2 rounded-sm p-0 text-caption-read-lg uppercase text-body-primary'
            aria-label='About AI-generated summary'
          >
            <SparkleIcon aria-hidden size={16} />
            AI-generated summary
            <InfoIcon aria-hidden className='text-info-500' />
          </Button>
        </TooltipTrigger>
        <TooltipContent className='max-w-xs'>
          Generate a summary after saving at least {SUMMARY_MIN_CHARACTERS} characters. This minimum avoids unnecessary
          generation costs. Summaries use the saved article version.{explanation && ` ${explanation}`}
        </TooltipContent>
      </Tooltip>
    </h2>
  );
  const action = editable && (
    <Button type='button' variant='secondary' size='xs' disabled={!enabled} title={explanation} onClick={onGenerate}>
      {article.summary ? <ArrowsClockwiseIcon aria-hidden /> : <SparkleIcon aria-hidden />}
      {article.summary ? 'Regenerate Summary' : 'Generate Summary'}
    </Button>
  );
  if (!article.summary)
    return (
      <section aria-label='AI-generated summary' className='space-y-3'>
        {title}
        {action}
      </section>
    );
  return (
    <Surface>
      <section aria-label='AI-generated summary'>
        <div className='flex flex-wrap items-center justify-between gap-3 bg-surface-subtle px-3 py-2'>
          {title}
          <div className='flex items-center gap-2'>
            {action}
            <Button
              type='button'
              variant='ghost'
              size='icon-xs'
              aria-label={open ? 'Collapse summary' : 'Expand summary'}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <CaretDownIcon aria-hidden className={open ? undefined : '-rotate-90'} />
            </Button>
          </div>
        </div>
        {open && (
          <div className='space-y-3 p-3 text-sm'>
            <p className='whitespace-pre-wrap break-words [overflow-wrap:anywhere]'>{article.summary.text}</p>
            <p className='text-xs text-body-secondary'>
              Sample summary · Version {article.summary.revision} · {timestamp(article.summary.date)}
              {article.summary.revision !== revision(article) &&
                ' · The saved article has changed since this summary was generated.'}
            </p>
          </div>
        )}
      </section>
    </Surface>
  );
}
