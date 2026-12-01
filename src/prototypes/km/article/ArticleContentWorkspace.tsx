import { useRef, useState } from 'react';
import {
  PencilSimpleIcon,
  UploadSimpleIcon,
  ClockCounterClockwiseIcon,
  SplitHorizontalIcon,
  CloudArrowUpIcon,
  FilePdfIcon,
  FileTextIcon,
  TrashIcon
} from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Input } from '@@/ui/primitives/input';
import { Tabs } from '@@/ui/primitives/tabs';
import { TabsList } from '@@/ui/primitives/tabs';
import { TabsTrigger } from '@@/ui/primitives/tabs';
import { TabsContent } from '@@/ui/primitives/tabs';
import { Select } from '@@/ui/primitives/select';
import { SelectTrigger } from '@@/ui/primitives/select';
import { SelectValue } from '@@/ui/primitives/select';
import { SelectContent } from '@@/ui/primitives/select';
import { SelectItem } from '@@/ui/primitives/select';
import { PdfPreview } from '@@/prototypes/km/article/PdfPreview';
import { ArticleVersionHistory, ArticleVersionCompare } from '@@/prototypes/km/article/ArticleVersions';
import MarkdownContentEditor from '@@/modules/portal/knowledge-management/components/shared/MarkdownContentEditor';
import ArticleContentPreview from '@@/modules/portal/knowledge-management/components/ArticleContentPreview';
import { formatBytes, revision, timestamp, type Article } from '@@/prototypes/km/model';
import { cn } from '@@/lib/utils';

export function ArticleContentWorkspace({
  creating = false,
  article,
  content,
  onContentChange,
  files,
  replacement,
  editable,
  onFile,
  onRemove
}: {
  creating?: boolean;
  article: Article;
  content: string;
  onContentChange: (content: string) => void;
  files: Record<string, File>;
  replacement: File | null;
  editable: boolean;
  onFile: (file: File) => Promise<boolean>;
  onRemove: () => void;
}) {
  const [tab, setTab] = useState('edit');
  const [active, setActive] = useState(revision(article));
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const version = article.versions.find((v) => v.revision === active);
  const current = active === revision(article);
  const file = current
    ? (replacement ?? files[`${article.id}:${active}`] ?? files[article.id])
    : files[`${article.id}:${active}`];
  const format = file?.name.split('.').pop()?.toUpperCase() ?? version?.format ?? article.format;
  const sample = (!current || !replacement) && Boolean(version?.samplePdf ?? (current && article.samplePdf));
  const text = current ? content : (version?.content ?? '');
  const pick = async (file?: File) => {
    if (!file || !editable) return;
    if (await onFile(file)) {
      setActive(revision(article));
      setTab('edit');
    }
  };
  return (
    <Tabs value={tab} onValueChange={setTab} className='min-w-0'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <TabsList className='h-auto flex-wrap justify-start rounded-sm bg-surface-subtle p-1'>
          <TabsTrigger value='edit' className='text-caption-read'>
            <PencilSimpleIcon aria-hidden />
            Edit Content
          </TabsTrigger>
          <TabsTrigger value='upload' className='text-caption-read' disabled={!editable}>
            <UploadSimpleIcon aria-hidden />
            Upload File
          </TabsTrigger>
          <TabsTrigger value='history' className='text-caption-read' disabled={creating}>
            <ClockCounterClockwiseIcon aria-hidden />
            Version History ({article.versions.length})
          </TabsTrigger>
          <TabsTrigger value='compare' className='text-caption-read' disabled={creating}>
            <SplitHorizontalIcon aria-hidden />
            Compare Versions
          </TabsTrigger>
        </TabsList>
        {tab === 'edit' && !creating && (
          <div className='flex items-center gap-2 text-xs'>
            <span className='font-semibold'>Active Version:</span>
            <Select value={String(active)} onValueChange={(v) => setActive(Number(v))}>
              <SelectTrigger aria-label='Active version' className='w-auto min-w-44' size='sm'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[...article.versions].reverse().map((v) => (
                  <SelectItem key={v.revision} value={String(v.revision)}>
                    Version {v.revision} · {timestamp(v.date)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <TabsContent value='edit' className='space-y-3'>
        {!current && (
          <p role='status' className='rounded-md border bg-info-100 p-3 text-xs'>
            Viewing stored version {active}. Current saved version: {revision(article)}. Metadata edits and summaries
            refer to the current article.
          </p>
        )}
        {file && current && (
          <div className='flex max-w-md items-center gap-3 rounded-sm border px-3 py-2'>
            <FileTextIcon aria-hidden size={24} />
            <div className='min-w-0 flex-1'>
              <p className='truncate text-xs font-semibold'>{file.name}</p>
              <p className='text-xs text-body-secondary'>
                {formatBytes(file.size)} · {replacement ? 'Not saved' : 'Saved file'}
              </p>
            </div>
            {replacement && (
              <Button
                type='button'
                variant='ghost'
                size='icon-xs'
                aria-label='Remove uploaded replacement'
                onClick={onRemove}
              >
                <TrashIcon aria-hidden />
              </Button>
            )}
          </div>
        )}
        {format === 'PDF' ? (
          <PdfPreview
            key={`${active}:${file?.name ?? 'saved'}`}
            file={file}
            name={file?.name ?? article.fileName ?? article.name}
            content={text}
            sample={sample}
          />
        ) : ['TXT', 'HTML'].includes(format) ? (
          current && editable ? (
            <MarkdownContentEditor value={text} onChange={onContentChange} starter height={527} />
          ) : (
            <ArticleContentPreview localContent={text} contentType={format === 'HTML' ? 'text/html' : 'text/plain'} />
          )
        ) : (
          <div className='rounded-md border p-5 text-sm'>
            <FilePdfIcon aria-hidden className='mb-2' />
            This file type has no inline preview. Save the replacement to retain it for this session.
          </div>
        )}
      </TabsContent>
      <TabsContent value='upload'>
        <Input
          ref={input}
          type='file'
          accept='.txt,.html,.pdf,.docx'
          aria-label='Replace document file'
          className='sr-only'
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = '';
          }}
          disabled={!editable}
        />
        <Button
          type='button'
          variant='ghost'
          fullWidth
          disabled={!editable}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            pick(e.dataTransfer.files[0]);
          }}
          className={cn(
            'flex h-[260px] w-full flex-col gap-4 rounded-md border border-dashed border-action-primary-200 bg-action-primary-100/10 p-8',
            dragging && 'bg-action-primary-100'
          )}
        >
          <span className='flex size-24 items-center justify-center rounded-full border border-action-primary-200 bg-surface-section'>
            <CloudArrowUpIcon aria-hidden className='size-[72px]' />
          </span>
          <span className='text-lg font-semibold text-action-primary'>Drag &amp; Drop your files here</span>
          <span className='text-sm font-normal text-body-primary'>or click to browse</span>
          <span className='text-xs font-light text-body-secondary'>Supported formats: .docx, .pdf, .txt, .html</span>
        </Button>
        <p className='mt-2 text-xs'>
          Size limit per file: 1 MB. Uploading prepares a replacement; Save Changes applies it.
        </p>
      </TabsContent>
      <TabsContent value='history'>
        <ArticleVersionHistory
          article={article}
          onView={(v) => {
            setActive(v.revision);
            setTab('edit');
          }}
        />
      </TabsContent>
      <TabsContent value='compare'>
        <ArticleVersionCompare article={article} />
      </TabsContent>
    </Tabs>
  );
}
