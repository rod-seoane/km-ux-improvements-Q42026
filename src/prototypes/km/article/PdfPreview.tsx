import { useEffect, useState } from 'react';
import {
  MinusIcon,
  PlusIcon,
  ArrowsOutSimpleIcon,
  ArrowCounterClockwiseIcon,
  DownloadSimpleIcon,
  PrinterIcon,
  CaretLeftIcon,
  CaretRightIcon
} from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Input } from '@@/ui/primitives/input';
import { cn } from '@@/lib/utils';

/** Local PDFs use the browser viewer; the bundled example has a matching printable PDF and interactive page preview. */
export function PdfPreview({
  file,
  content,
  name,
  sample = false
}: {
  file?: File;
  content: string;
  name: string;
  sample?: boolean;
}) {
  const [source, setSource] = useState('');
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const paragraphs = content.split('\n\n');
  const mid = Math.ceil(paragraphs.length / 2);
  const pages = [paragraphs.slice(0, mid), paragraphs.slice(mid)];
  useEffect(() => {
    let disposed = false;
    let objectUrl = '';
    setSource('');
    setError('');
    const build = async () => {
      try {
        if (file) objectUrl = URL.createObjectURL(file);
        else if (sample) {
          const { buildSamplePdf } = await import('@@/prototypes/km/article/sample-pdf-document');
          const blob = await buildSamplePdf(content, name);
          objectUrl = URL.createObjectURL(blob);
        }
        if (disposed) {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          return;
        }
        setSource(objectUrl);
      } catch {
        if (!disposed) setError('The PDF preview could not be loaded. Try selecting the file again.');
      }
    };
    build();
    return () => {
      disposed = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, sample, content, name]);
  const download = () => {
    const a = document.createElement('a');
    a.href = source;
    a.download = file?.name ?? (name.toLowerCase().endsWith('.pdf') ? name : `${name}.pdf`);
    a.click();
  };
  const print = () => {
    window.open(source, '_blank', 'noopener,noreferrer');
  };
  if (error)
    return (
      <p role='alert' className='rounded-md border border-error-200 bg-error-100 p-4 text-sm'>
        {error}
      </p>
    );
  if (!sample && !file)
    return (
      <div className='rounded-md border p-6 text-sm text-body-secondary'>
        The original PDF is unavailable after refresh. Upload the file to preview it. Stored metadata and any available
        text remain in version history.
      </div>
    );
  if (!sample)
    return (
      <div className='h-[600px] overflow-hidden rounded-md border bg-neutral-200'>
        {source ? (
          <iframe title='PDF article preview' src={source} className='h-full w-full border-0' />
        ) : (
          <p role='status' className='p-4 text-sm'>
            Loading PDF…
          </p>
        )}
      </div>
    );
  return (
    <section aria-label='PDF preview' className='overflow-hidden rounded-md border'>
      <div className='flex min-h-14 flex-wrap items-center justify-between gap-3 bg-surface-subtle px-4 py-2'>
        <span className='max-w-52 truncate text-sm' title={name}>
          {name}.pdf
        </span>
        <div className='flex items-center gap-2'>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label='Previous PDF page'
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <CaretLeftIcon aria-hidden />
          </Button>
          <Input
            type='number'
            min={1}
            max={2}
            aria-label='PDF page'
            value={page}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (n >= 1 && n <= 2) setPage(n);
            }}
            className='h-6 w-12 text-center'
          />
          <span className='text-sm'>/ 2</span>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label='Next PDF page'
            disabled={page === 2}
            onClick={() => setPage(page + 1)}
          >
            <CaretRightIcon aria-hidden />
          </Button>
          <span className='mx-2 h-6 border-l' />
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label='Zoom out PDF'
            disabled={zoom <= 50}
            onClick={() => setZoom(zoom - 25)}
          >
            <MinusIcon aria-hidden />
          </Button>
          <span className='min-w-12 bg-action-primary px-2 py-1 text-center text-xs text-white'>{zoom}%</span>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label='Zoom in PDF'
            disabled={zoom >= 150}
            onClick={() => setZoom(zoom + 25)}
          >
            <PlusIcon aria-hidden />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label='Fit PDF page'
            onClick={() => {
              setZoom(100);
              setRotation(0);
            }}
          >
            <ArrowsOutSimpleIcon aria-hidden />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            aria-label='Rotate PDF page'
            onClick={() => setRotation((rotation + 90) % 360)}
          >
            <ArrowCounterClockwiseIcon aria-hidden />
          </Button>
        </div>
        <div className='flex gap-2'>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            disabled={!source}
            aria-label='Download PDF'
            onClick={download}
          >
            <DownloadSimpleIcon aria-hidden />
          </Button>
          <Button
            type='button'
            variant='ghost'
            size='icon-xs'
            disabled={!source}
            aria-label='Open printable PDF'
            onClick={print}
          >
            <PrinterIcon aria-hidden />
          </Button>
        </div>
      </div>
      <div className='h-[540px] overflow-auto bg-neutral-200 p-8'>
        <article
          aria-label={`PDF page ${page} content`}
          className={cn(
            'mx-auto min-h-[760px] w-[595px] origin-top bg-surface-section px-14 py-16 text-sm shadow-sm',
            zoom === 50 && 'w-[298px] text-xs',
            zoom === 75 && 'w-[446px]',
            zoom === 125 && 'w-[744px] text-base',
            zoom === 150 && 'w-[893px] text-lg',
            rotation === 90 && 'rotate-90',
            rotation === 180 && 'rotate-180',
            rotation === 270 && 'rotate-270'
          )}
        >
          {pages[page - 1].map((paragraph, index) => (
            <p
              key={index}
              className={cn('mb-5 whitespace-pre-line leading-relaxed', page === 1 && index === 0 && 'text-h3')}
            >
              {paragraph}
            </p>
          ))}
          <p className='mt-12 text-xs text-body-secondary'>Sample document · Page {page} of 2</p>
        </article>
      </div>
    </section>
  );
}
