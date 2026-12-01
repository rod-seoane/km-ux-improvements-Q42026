import { useEffect, useState } from 'react';
import { useBlocker, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  FileTextIcon,
  SparkleIcon,
  ArrowsClockwiseIcon,
  CalendarBlankIcon,
  LinkIcon,
  TagIcon,
  GitBranchIcon,
  SidebarSimpleIcon,
  FloppyDiskIcon,
  XCircleIcon,
  FlaskIcon,
  UploadSimpleIcon,
  DownloadSimpleIcon,
  PencilSimpleIcon,
  ClockCounterClockwiseIcon,
  SplitHorizontalIcon,
  ArrowLeftIcon,
  TrashIcon,
  AddressBookTabsIcon,
  LinkBreakIcon,
  LinkSimpleBreakIcon,
  CaretLeftIcon,
  CaretRightIcon
} from '@phosphor-icons/react';
import MarkdownContentEditor from '@@/modules/portal/knowledge-management/components/shared/MarkdownContentEditor';
import ArticleContentPreview from '@@/modules/portal/knowledge-management/components/ArticleContentPreview';
import { Button } from '@@/ui/primitives/button';
import { Input } from '@@/ui/primitives/input';
import { Checkbox } from '@@/ui/primitives/checkbox';
import { Form } from '@@/ui/primitives/form';
import { FormField } from '@@/ui/primitives/form';
import { FormItem } from '@@/ui/primitives/form';
import { FormControl } from '@@/ui/primitives/form';
import { FormLabel } from '@@/ui/primitives/form';
import { FormMessage } from '@@/ui/primitives/form';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';
import { Tabs } from '@@/ui/primitives/tabs';
import { TabsList } from '@@/ui/primitives/tabs';
import { TabsTrigger } from '@@/ui/primitives/tabs';
import { TabsContent } from '@@/ui/primitives/tabs';
import { Choice } from '@@/prototypes/km/components';
import { Page, Surface, SectionHeading, StateChip, Empty } from '@@/prototypes/km/shared';
import { TagPicker, TagChips } from '@@/prototypes/km/Tags';
import { AgentTester } from '@@/prototypes/km/AgentTester';
import { usePrototype, emptyArticle, url, articleListPath, changeRequestPath } from '@@/prototypes/km/PrototypeContext';
import { submitArticle, deleteArticle, revision, timestamp, now, type Article } from '@@/prototypes/km/model';
import { Select } from '@@/ui/primitives/select';
import { SelectTrigger } from '@@/ui/primitives/select';
import { SelectValue } from '@@/ui/primitives/select';
import { SelectContent } from '@@/ui/primitives/select';
import { SelectItem } from '@@/ui/primitives/select';
import { InputGroup } from '@@/ui/primitives/input-group';
import { InputGroupAddon } from '@@/ui/primitives/input-group';
import { ArticleContentWorkspace } from '@@/prototypes/km/article/ArticleContentWorkspace';
import { pdfExample, PDF_EXAMPLE_ID } from '@@/prototypes/km/article/pdf-example';
import { ArticleSummary } from '@@/prototypes/km/article/ArticleSummary';
import { txtExample, TXT_EXAMPLE_ID } from '@@/prototypes/km/article/txt-example';
import { meetsSummaryMinimum } from '@@/prototypes/km/article/summary';
import { ChangeRequestFieldsSection } from '@@/products/portal/modules/gracl/components/ChangeRequestFieldsSection';
import type { GraclMetadata } from '@@/products/portal/modules/gracl/api/change-requests';
import { cn } from '@@/lib/utils';
export function ArticlePage() {
  const { articleId } = useParams();
  const [params] = useSearchParams();
  const { data, setData } = usePrototype();
  const [pdfSample] = useState(pdfExample);
  const [txtSample] = useState(txtExample);
  const example = articleId === PDF_EXAMPLE_ID ? pdfSample : articleId === TXT_EXAMPLE_ID ? txtSample : undefined;
  useEffect(() => {
    if (!example) return;
    setData((previous) =>
      previous.articles.some((item) => item.id === example.id)
        ? previous
        : { ...previous, articles: [...previous.articles, example] }
    );
  }, [articleId, example, setData]);
  const [newArticle] = useState(() => emptyArticle(params.get('kb') ?? ''));
  const article = articleId ? (data.articles.find((a) => a.id === articleId) ?? example) : newArticle;
  if (!article) return <Empty title='Article not found' />;
  return <ArticleEditor key={`${article.id}:${article.updated}`} article={article} creating={!articleId} />;
}
function ArticleEditor({ article, creating }: { article: Article; creating: boolean }) {
  const { data, setData, admin, mode, notify, files, setFiles, listContext } = usePrototype();
  const navigate = useNavigate();
  const pdfView = !creating && article.format === 'PDF';
  const textView = !creating && ['TXT', 'HTML'].includes(article.format);
  const workspaceView = pdfView || textView;
  const reviewed = creating || workspaceView;
  const listParams = new URLSearchParams(listContext.split('?')[1] ?? '');
  let navigationTags: Record<string, string> = {};
  try {
    navigationTags = JSON.parse(listParams.get('tags') ?? '{}') ?? {};
  } catch {
    /* Ignore malformed saved filters. */
  }
  let navigationArticles = data.articles.filter(
    (item) =>
      (!listParams.get('kb') || item.kbId === listParams.get('kb')) &&
      item.name.toLowerCase().includes((listParams.get('q') ?? '').toLowerCase()) &&
      (!listParams.getAll('format').length || listParams.getAll('format').includes(item.format)) &&
      (!listParams.getAll('flow').length || listParams.getAll('flow').includes(item.flow || 'No association')) &&
      (!listParams.getAll('sync').length || listParams.getAll('sync').includes(item.syncState)) &&
      Object.entries(navigationTags).every(([key, value]) => item.tags[key] === value)
  );
  const selectedIds = listParams.getAll('selected');
  if (selectedIds.length) navigationArticles = navigationArticles.filter((item) => selectedIds.includes(item.id));
  const sort = listParams.get('sort');
  if (sort && ['name', 'size', 'updated', 'format', 'syncState'].includes(sort)) {
    navigationArticles = [...navigationArticles].sort((left, right) => {
      const a = left[sort as 'name' | 'size' | 'updated' | 'format' | 'syncState'];
      const b = right[sort as 'name' | 'size' | 'updated' | 'format' | 'syncState'];
      const order = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b));
      return listParams.get('direction') === 'desc' ? -order : order;
    });
  }
  if (!navigationArticles.some((item) => item.id === article.id)) navigationArticles = [article];
  const navigationIndex = navigationArticles.findIndex((item) => item.id === article.id);

  const [panel, setPanel] = useState(true);
  const [test, setTest] = useState(false);
  const [compare, setCompare] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [selectedVersions, setSelectedVersions] = useState<number[]>([]);
  const [tags, setTags] = useState(article.tags);
  const [replacement, setReplacement] = useState<File | null>(null);
  const [tab, setTab] = useState('edit');
  const [editorReset, setEditorReset] = useState(0);
  const form = useForm({
    defaultValues: {
      name: article.name,
      kbId: article.kbId,
      content: article.content,
      flow: article.flow || 'none',
      changeRequest: { criticality: 'NORMAL' } as GraclMetadata
    }
  });
  form.register('content', {
    validate: (value) =>
      !['TXT', 'HTML'].includes(replacement?.name.split('.').pop()?.toUpperCase() ?? article.format) ||
      Boolean(value.trim()) ||
      'Article content is required'
  });
  const requestMetadata = form.watch('changeRequest');
  const requestMode = mode === 'Approval' ? mode : requestMetadata.scheduleDatestamp ? 'Scheduled' : mode;
  const base = data.bases.find((b) => b.id === form.watch('kbId'));
  const editable = admin && (creating || base?.type === 'External');
  const dirty = form.formState.isDirty || JSON.stringify(tags) !== JSON.stringify(article.tags) || replacement !== null;
  const blocker = useBlocker(dirty);
  const file = replacement ?? files[article.id];
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  const save = form.handleSubmit(async (values) => {
    let content = values.content;
    let format = article.format;
    if (replacement) {
      format = replacement.name.split('.').pop()?.toUpperCase() as Article['format'];
      content = ['TXT', 'HTML'].includes(format) ? values.content : `Replacement file: ${replacement.name}`;
    }
    const { changeRequest, ...articleValues } = values;
    const updated = {
      ...article,
      ...articleValues,
      name: values.name.trim(),
      content,
      format,
      tags,
      flow: values.flow === 'none' ? '' : values.flow,
      size: replacement?.size ?? article.size,
      fileName: replacement?.name ?? article.fileName,
      samplePdf: replacement ? false : article.samplePdf
    };
    if (changeRequest.scheduleDatestamp && changeRequest.scheduleDatestamp <= Date.now()) {
      form.setError('changeRequest', { message: 'Choose a future date and time.' });
      return;
    }
    const submitted = submitArticle(data, updated, requestMode);
    const next = {
      ...submitted,
      activity: submitted.activity.map((job, index) =>
        index === 0
          ? {
              ...job,
              description: changeRequest.description?.trim() || undefined,
              criticality: changeRequest.criticality ?? 'NORMAL',
              ...(changeRequest.scheduleDatestamp
                ? { scheduledFor: new Date(changeRequest.scheduleDatestamp).toISOString() }
                : {})
            }
          : job
      )
    };
    setData(next);
    if (replacement)
      setFiles((previous) => ({
        ...previous,
        ...(previous[article.id] ? { [`${article.id}:${revision(article)}`]: previous[article.id] } : {}),
        [requestMode === 'Immediate' ? article.id : next.activity[0].id]: replacement,
        ...(requestMode === 'Immediate' ? { [`${article.id}:${revision(article) + 1}`]: replacement } : {})
      }));
    form.reset(values);
    setReplacement(null);
    notify(
      requestMode === 'Immediate'
        ? 'Article saved. AI retrieval availability is not confirmed.'
        : requestMode === 'Approval'
          ? 'Change request created. The effective content remains unchanged.'
          : `Article change scheduled${changeRequest.scheduleDatestamp ? ' for ' + timestamp(new Date(changeRequest.scheduleDatestamp).toISOString()) : ' for tomorrow'}. The effective content remains unchanged.`
    );
    if (creating) {
      setTags({});
      setTimeout(
        () =>
          navigate(
            requestMode === 'Immediate'
              ? url(`/articles/${article.id}`)
              : changeRequestPath(
                  listContext,
                  updated.kbId,
                  requestMode === 'Approval' ? 'Awaiting approval' : 'Scheduled'
                )
          ),
        0
      );
    } else if (requestMode !== 'Immediate') {
      setTags(article.tags);
      form.reset({
        name: article.name,
        kbId: article.kbId,
        content: article.content,
        flow: article.flow || 'none',
        changeRequest: { criticality: 'NORMAL' }
      });
    }
  });
  const discard = () => {
    form.reset();
    setEditorReset((previous) => previous + 1);
    setTags(article.tags);
    setReplacement(null);
  };
  const back = () => navigate(articleListPath(listContext, article.kbId));
  const generate = () => {
    if (dirty || creating || !editable || !meetsSummaryMinimum(article.content)) return;
    setData((previous) => ({
      ...previous,
      articles: previous.articles.map((a) =>
        a.id === article.id
          ? {
              ...a,
              summary: { text: a.content.replace(/<[^>]*>/g, '').slice(0, 240), revision: revision(a), date: now() }
            }
          : a
      )
    }));
    notify('Sample summary generated from the saved article.');
  };
  const acceptReplacement = async (candidate: File) => {
    const format = candidate.name.split('.').pop()?.toUpperCase() ?? '';
    if (!candidate.size || candidate.size > 1048576 || !['TXT', 'HTML', 'PDF', 'DOCX'].includes(format)) {
      notify('Use a non-empty TXT, HTML, PDF or DOCX file up to 1 MB.');
      return false;
    }
    try {
      if (format === 'PDF' && !(await candidate.slice(0, 1024).text()).includes('%PDF-')) {
        notify('This file could not be read as a PDF. Choose a valid PDF document.');
        return false;
      }
      const text = ['TXT', 'HTML'].includes(format) ? await candidate.text() : `Replacement file: ${candidate.name}`;
      setReplacement(candidate);
      form.setValue('content', text, { shouldDirty: true, shouldValidate: true });
      return true;
    } catch {
      notify('Unable to read this file. Try selecting it again.');
      return false;
    }
  };
  const download = async () => {
    try {
      let source: Blob =
        file ??
        new Blob([article.content], {
          type: article.format === 'HTML' ? 'text/html' : 'text/plain'
        });
      if (!file && article.format === 'PDF' && article.samplePdf) {
        const { buildSamplePdf } = await import('@@/prototypes/km/article/sample-pdf-document');
        source = await buildSamplePdf(article.content, article.name);
      }
      const objectUrl = URL.createObjectURL(source);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = file?.name ?? `${article.name}.${article.format.toLowerCase()}`;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch {
      notify('The article could not be downloaded. Please try again.');
    }
  };
  const preview = (content: string) =>
    ['PDF', 'DOCX'].includes(article.format) && !file ? (
      <p className='p-5 text-sm text-body-secondary'>
        The original file is unavailable for this sample or after a browser refresh. Upload a document to use its
        preview and download.
      </p>
    ) : (
      <ArticleContentPreview
        localContent={content}
        localFile={file}
        contentType={
          article.format === 'PDF'
            ? 'application/pdf'
            : article.format === 'DOCX'
              ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
              : article.format === 'HTML'
                ? 'text/html'
                : 'text/plain'
        }
      />
    );
  return (
    <Page
      title={creating ? 'Create Article' : article.name}
      crumb={creating ? 'Create Article' : 'Article Details'}
      actions={
        !creating && (
          <div className='flex items-center gap-3'>
            <Button variant='secondary' size='small' className='bg-surface-section' onClick={() => setTest(true)}>
              <FlaskIcon aria-hidden />
              Test Agent
            </Button>
            <Button
              variant='secondary'
              size='small'
              className='bg-surface-section'
              disabled={
                ['PDF', 'DOCX'].includes(article.format) && !file && !(article.format === 'PDF' && article.samplePdf)
              }
              onClick={download}
            >
              <DownloadSimpleIcon aria-hidden />
              Download Article
            </Button>
          </div>
        )
      }
    >
      <Surface className='min-h-0 flex-1 overflow-hidden'>
        <Form {...form}>
          <form onSubmit={save} className='flex h-full min-h-0'>
            <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
              <div className='min-h-0 flex-1 space-y-6 overflow-y-auto p-4'>
                <section className='space-y-4'>
                  <div className='flex items-center justify-between'>
                    <h3 className={reviewed ? 'text-h4' : 'text-h5'}>Details</h3>
                    {!reviewed && <StateChip value={dirty ? 'Unsaved changes' : 'Saved'} />}
                  </div>
                  <div className='grid gap-4 rounded-md bg-surface-subtle p-4 md:grid-cols-2'>
                    <FormField
                      control={form.control}
                      name='name'
                      rules={{ validate: (value) => value.trim().length > 0 || 'Article Name is required' }}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{creating ? '* Article Name' : 'Article Name'}</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder='Enter article name'
                              disabled={!editable}
                              aria-required='true'
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {creating ? (
                      <FormField
                        control={form.control}
                        name='kbId'
                        rules={{ required: 'Select a knowledge base' }}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Knowledge Base</FormLabel>
                            <FormControl>
                              <Choice
                                label='Knowledge Base'
                                disabled={!editable || Boolean(article.kbId)}
                                value={field.value}
                                onChange={field.onChange}
                                options={data.bases
                                  .filter((b) => b.type === 'External')
                                  .map((b) => ({ value: b.id, label: b.name }))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ) : (
                      <FormField
                        control={form.control}
                        name='kbId'
                        render={() => (
                          <FormItem>
                            <FormLabel>Knowledge Base</FormLabel>
                            <FormControl>
                              <Input disabled value={base?.name ?? ''} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>
                </section>
                <ArticleSummary
                  article={article}
                  editable={editable}
                  dirty={dirty}
                  creating={creating}
                  onGenerate={generate}
                />
                <section className='space-y-3'>
                  <h3 className={reviewed ? 'text-h4' : 'text-h5'}>Content</h3>
                  {workspaceView || creating ? (
                    <ArticleContentWorkspace
                      key={editorReset}
                      creating={creating}
                      article={article}
                      content={form.watch('content')}
                      onContentChange={(content) => form.setValue('content', content, { shouldDirty: true })}
                      files={files}
                      replacement={replacement}
                      editable={editable}
                      onFile={acceptReplacement}
                      onRemove={() => {
                        setReplacement(null);
                        form.setValue('content', article.content, { shouldDirty: true });
                        if (creating) setEditorReset((value) => value + 1);
                      }}
                    />
                  ) : (
                    <Tabs value={tab} onValueChange={setTab}>
                      <TabsList
                        className={
                          creating
                            ? 'h-auto flex-wrap justify-start rounded-sm bg-surface-subtle p-1'
                            : 'h-auto rounded-none border-b bg-transparent p-0'
                        }
                      >
                        <TabsTrigger value='edit' className={creating ? 'text-caption-read' : 'rounded-none text-sm'}>
                          {creating && <PencilSimpleIcon aria-hidden />}Edit content
                        </TabsTrigger>
                        {!creating && (
                          <TabsTrigger value='preview' className='rounded-none text-sm'>
                            Preview
                          </TabsTrigger>
                        )}
                        <TabsTrigger value='upload' className={creating ? 'text-caption-read' : 'rounded-none text-sm'}>
                          <UploadSimpleIcon aria-hidden />
                          Upload file
                        </TabsTrigger>
                        {creating && (
                          <>
                            <TabsTrigger value='history' className='text-caption-read' disabled>
                              <ClockCounterClockwiseIcon aria-hidden />
                              Version History (0)
                            </TabsTrigger>
                            <TabsTrigger value='compare' className='text-caption-read' disabled>
                              <SplitHorizontalIcon aria-hidden />
                              Compare Versions
                            </TabsTrigger>
                          </>
                        )}
                      </TabsList>
                      <TabsContent value='edit'>
                        <FormField
                          control={form.control}
                          name='content'
                          rules={
                            ['TXT', 'HTML'].includes(
                              replacement?.name.split('.').pop()?.toUpperCase() ?? article.format
                            )
                              ? { validate: (value) => value.trim().length > 0 || 'Article content is required' }
                              : undefined
                          }
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='sr-only'>Article content</FormLabel>
                              <FormControl>
                                <div aria-label='Article content editor' className='min-w-0'>
                                  {editable && ['TXT', 'HTML'].includes(article.format) ? (
                                    <MarkdownContentEditor
                                      key={editorReset}
                                      value={field.value}
                                      onChange={field.onChange}
                                      height={creating ? 527 : 460}
                                      starter={creating}
                                    />
                                  ) : (
                                    preview(field.value)
                                  )}
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>
                      <TabsContent value='preview'>
                        <div className='min-h-72 rounded-sm border p-4'>
                          {article.format === 'HTML' ? (
                            <iframe
                              sandbox=''
                              title='HTML article preview'
                              srcDoc={form.watch('content')}
                              className='h-96 w-full bg-surface-section'
                            />
                          ) : (
                            preview(form.watch('content'))
                          )}
                        </div>
                      </TabsContent>
                      <TabsContent value='upload'>
                        <div className='space-y-4 rounded-sm border p-5'>
                          <p className='text-sm'>
                            Replace the document with a TXT, HTML, PDF or DOCX file, up to 1 MB. Save changes to apply
                            the replacement.
                          </p>
                          <Input
                            aria-label='Replace document file'
                            type='file'
                            accept='.txt,.html,.pdf,.docx'
                            disabled={!editable}
                            onChange={(event) => {
                              const candidate = event.target.files?.[0];
                              if (candidate) acceptReplacement(candidate);
                              event.target.value = '';
                            }}
                          />
                          {replacement && (
                            <p className='text-sm'>
                              {replacement.name} selected.{' '}
                              {mode !== 'Immediate' &&
                                'Replacement will follow the selected approval or schedule scenario.'}
                            </p>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                  )}
                </section>
                {(workspaceView || creating) && (
                  <FormField
                    control={form.control}
                    name='content'
                    render={() => (
                      <FormItem>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                {textView || creating ? (
                  <FormField
                    control={form.control}
                    name='changeRequest'
                    render={({ field }) => (
                      <FormItem
                        className={
                          creating
                            ? 'p-4 [&_[data-slot=collapsible-trigger]]:text-action-primary [&_[data-slot=collapsible-content]]:p-4 [&_[data-slot=collapsible-content]>div]:space-y-8'
                            : '[&_[data-slot=collapsible-trigger]]:text-action-primary'
                        }
                      >
                        <ChangeRequestFieldsSection
                          value={field.value}
                          onChange={field.onChange}
                          descriptionRows={1}
                          showScheduleHelp={!creating}
                          disabled={!editable}
                          idPrefix='article-change'
                          labels={{ schedule: 'Scheduled for (Optional)' }}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <details className='border-t py-3'>
                    <summary className='cursor-pointer text-sm font-semibold text-action-primary'>
                      Change Request Details
                    </summary>
                    <p className='mt-3 text-sm text-body-secondary'>
                      This save will be{' '}
                      {mode === 'Immediate'
                        ? 'applied immediately'
                        : mode === 'Approval'
                          ? 'submitted for approval'
                          : 'scheduled for tomorrow'}
                      . Saving does not establish the revision available to an AI agent.
                    </p>
                  </details>
                )}
              </div>
              <footer
                className={cn(
                  'flex shrink-0 flex-wrap items-center gap-4 bg-surface-section px-4 py-4',
                  !reviewed && 'justify-between border-t'
                )}
              >
                <div className='flex min-w-0 flex-wrap gap-3'>
                  <Button type='button' variant='ghost' onClick={reviewed ? back : dirty ? discard : back}>
                    {reviewed ? <ArrowLeftIcon aria-hidden /> : <XCircleIcon aria-hidden />}
                    {reviewed
                      ? 'Back to Articles List'
                      : dirty
                        ? 'Cancel changes'
                        : listContext.includes('/knowledge-bases/')
                          ? 'Back to knowledge base'
                          : 'Back to articles'}
                  </Button>
                  {reviewed && editable && (
                    <Button type='button' variant='secondary' disabled={!dirty} onClick={discard}>
                      <TrashIcon aria-hidden />
                      Discard Changes
                    </Button>
                  )}
                  {editable && (
                    <Button type='submit' disabled={!dirty && !creating}>
                      <FloppyDiskIcon aria-hidden />
                      {reviewed
                        ? requestMode === 'Approval'
                          ? 'Submit for approval'
                          : requestMode === 'Scheduled'
                            ? 'Schedule changes'
                            : 'Save Changes'
                        : requestMode === 'Approval'
                          ? 'Submit for approval'
                          : requestMode === 'Scheduled'
                            ? 'Schedule changes'
                            : 'Save changes'}
                    </Button>
                  )}
                </div>
                {!reviewed && (
                  <span className='text-xs text-body-secondary'>AI retrieval readiness: not confirmed</span>
                )}
              </footer>
            </div>
            <aside
              className={cn(
                'flex shrink-0 flex-col overflow-hidden border-l transition-[width]',
                panel ? 'w-[352px] max-w-[40%]' : 'w-12'
              )}
            >
              <div className='flex min-h-8 shrink-0 items-center justify-end border-b px-2'>
                {workspaceView && panel && (
                  <div className='mr-auto flex items-center gap-2'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='xs'
                      disabled={dirty || navigationIndex <= 0}
                      onClick={() => navigate(url(`/articles/${navigationArticles[navigationIndex - 1].id}`))}
                    >
                      <CaretLeftIcon aria-hidden />
                      Previous
                    </Button>
                    <span className='text-xs'>
                      {navigationIndex + 1} of {navigationArticles.length}
                    </span>
                    <Button
                      type='button'
                      variant='ghost'
                      size='xs'
                      disabled={dirty || navigationIndex >= navigationArticles.length - 1}
                      onClick={() => navigate(url(`/articles/${navigationArticles[navigationIndex + 1].id}`))}
                    >
                      Next
                      <CaretRightIcon aria-hidden />
                    </Button>
                  </div>
                )}

                <Button
                  type='button'
                  variant='ghost'
                  size='icon-xs'
                  aria-label={panel ? 'Collapse document details' : 'Expand document details'}
                  aria-expanded={panel}
                  onClick={() => setPanel(!panel)}
                >
                  <SidebarSimpleIcon aria-hidden />
                </Button>
              </div>
              {panel && (
                <div className='min-h-0 flex-1 divide-y overflow-y-auto'>
                  <section className='space-y-4 p-4'>
                    <SectionHeading icon={reviewed ? undefined : <FileTextIcon aria-hidden size={16} />}>
                      Document details
                    </SectionHeading>
                    <dl className='space-y-3 text-xs'>
                      <div className='flex gap-2'>
                        {reviewed && <AddressBookTabsIcon aria-hidden size={14} />}
                        <dt className='font-semibold'>Author:</dt>
                        <dd className='text-body-secondary'>{article.author}</dd>
                      </div>
                      <div className='flex gap-2'>
                        <CalendarBlankIcon aria-hidden size={14} />
                        <dt className='font-semibold'>Date created:</dt>
                        <dd className='text-body-secondary'>{timestamp(article.created)}</dd>
                      </div>
                      {workspaceView && (
                        <div className='flex gap-2'>
                          <CalendarBlankIcon aria-hidden size={14} />
                          <dt className='font-semibold'>Last modified:</dt>
                          <dd className='text-body-secondary'>{timestamp(article.updated)}</dd>
                        </div>
                      )}
                      {!creating && (
                        <>
                          <div className='flex flex-wrap items-start gap-2'>
                            <SparkleIcon aria-hidden size={14} />
                            <dt className='font-semibold'>AI summary generated at:</dt>
                            <dd className='text-body-secondary'>{timestamp(article.summary?.date)}</dd>
                          </div>
                          <div className='flex gap-2'>
                            <ArrowsClockwiseIcon aria-hidden size={14} />
                            <dt className='font-semibold'>AI summary source version:</dt>
                            <dd className='text-body-secondary'>
                              {article.summary ? `v.${article.summary.revision}` : '—'}
                            </dd>
                          </div>
                        </>
                      )}
                    </dl>
                  </section>
                  <section className='space-y-3 p-4'>
                    <SectionHeading icon={reviewed ? undefined : <LinkIcon aria-hidden size={16} />}>
                      Content association
                    </SectionHeading>
                    <p className='text-sm'>Associate this content with a Connect contact flow.</p>
                    <FormField
                      control={form.control}
                      name='flow'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className={reviewed ? undefined : 'sr-only'}>
                            {reviewed ? 'Association' : 'Associated contact flow'}
                          </FormLabel>
                          <FormControl>
                            {reviewed ? (
                              <InputGroup className='group/association'>
                                <InputGroupAddon>
                                  {field.value !== 'none' ? (
                                    <Button
                                      type='button'
                                      variant='ghost'
                                      size='icon-xs'
                                      disabled={!editable}
                                      aria-label='Unlink contact flow'
                                      title='Unlink contact flow'
                                      onClick={() => field.onChange('none')}
                                      className='group/unlink'
                                    >
                                      <LinkIcon
                                        aria-hidden
                                        className='group-hover/unlink:hidden group-focus-visible/unlink:hidden'
                                      />
                                      <LinkBreakIcon
                                        aria-hidden
                                        className='hidden group-hover/unlink:block group-focus-visible/unlink:block'
                                      />
                                    </Button>
                                  ) : (
                                    <LinkSimpleBreakIcon aria-hidden size={18} />
                                  )}
                                </InputGroupAddon>
                                <Select value={field.value} onValueChange={field.onChange} disabled={!editable}>
                                  <SelectTrigger
                                    aria-label='Associated contact flow'
                                    className='min-w-0 flex-1 text-body-primary'
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value='none'>Select a Contact Flow</SelectItem>
                                    {Array.from(
                                      new Set([
                                        'Customer support',
                                        'Billing support',
                                        'Urgent assistance',
                                        ...data.articles.map((item) => item.flow).filter(Boolean)
                                      ])
                                    ).map((value) => (
                                      <SelectItem key={value} value={value!}>
                                        {value}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </InputGroup>
                            ) : (
                              <Choice
                                label='Associated contact flow'
                                value={field.value}
                                disabled={!editable}
                                onChange={field.onChange}
                                options={[
                                  { value: 'none', label: 'No association' },
                                  ...['Customer support', 'Billing support', 'Urgent assistance'].map((value) => ({
                                    value,
                                    label: value
                                  }))
                                ]}
                              />
                            )}
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <p className={cn('text-xs text-body-secondary', reviewed && 'sr-only')}>
                      Removing an association keeps the article. An association does not prove restricted AI retrieval.
                    </p>
                  </section>
                  <section className='space-y-4 p-4'>
                    <div className='flex items-center justify-between'>
                      <SectionHeading icon={reviewed ? undefined : <TagIcon aria-hidden size={16} />}>
                        Tags
                      </SectionHeading>
                      {editable && <TagPicker tags={tags} onChange={setTags} label='Add new tag' />}
                    </div>
                    <TagPicker
                      tags={tags}
                      onChange={setTags}
                      disabled={!editable}
                      filter
                      searchField={reviewed}
                      label='Search existing tags'
                    />
                    <TagChips
                      tags={tags}
                      onRemove={
                        editable
                          ? (key) =>
                              setTags((previous) =>
                                Object.fromEntries(Object.entries(previous).filter(([k]) => k !== key))
                              )
                          : undefined
                      }
                    />
                  </section>
                  {!reviewed && (
                    <section className='space-y-4 p-4'>
                      <SectionHeading icon={<GitBranchIcon aria-hidden size={16} />}>Versions</SectionHeading>
                      <p className='text-xs text-body-secondary'>Select exactly two stored versions to compare.</p>
                      {[...article.versions].reverse().map((version) => (
                        <div key={version.revision} className='flex items-center gap-3 rounded-md border p-2'>
                          <Checkbox
                            aria-label={`Select version ${version.revision}`}
                            checked={selectedVersions.includes(version.revision)}
                            disabled={!selectedVersions.includes(version.revision) && selectedVersions.length === 2}
                            onCheckedChange={(value) =>
                              setSelectedVersions((previous) =>
                                value ? [...previous, version.revision] : previous.filter((v) => v !== version.revision)
                              )
                            }
                          />
                          <div>
                            <p className='text-sm font-semibold'>
                              v. {version.revision}
                              {version.revision === revision(article) && ' · Current stored'}
                            </p>
                            <p className='text-xs text-body-secondary'>{timestamp(version.date)}</p>
                          </div>
                        </div>
                      ))}
                      <Button
                        type='button'
                        variant='secondary'
                        disabled={selectedVersions.length !== 2}
                        onClick={() => setCompare(true)}
                      >
                        Compare versions ({selectedVersions.length}/2)
                      </Button>
                    </section>
                  )}
                  {!creating && editable && (
                    <section className='p-4'>
                      <Button
                        type='button'
                        variant='destructive-ghost'
                        disabled={dirty}
                        onClick={() => setDeleting(true)}
                      >
                        <TrashIcon aria-hidden />
                        Delete article
                      </Button>
                      {dirty && (
                        <p className='mt-2 text-xs text-body-secondary'>
                          Save or cancel your edits before deleting the article.
                        </p>
                      )}
                    </section>
                  )}
                </div>
              )}
            </aside>
          </form>
        </Form>
      </Surface>
      <Dialog open={deleting} onOpenChange={setDeleting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {article.name}?</DialogTitle>
            <DialogDescription>
              Deleting this article removes it and its saved versions from {base?.name ?? 'this knowledge base'}.
              {article.flow && ` The associated contact flow, ${article.flow}, will remain in place.`}
            </DialogDescription>
          </DialogHeader>
          <p className='text-sm'>
            {mode === 'Immediate'
              ? 'The article will be deleted immediately. This cannot be undone.'
              : mode === 'Approval'
                ? 'A deletion request will be submitted for approval. The article stays available until the request is approved and applied.'
                : 'Deletion will be scheduled for tomorrow. The article stays available until the scheduled deletion is applied.'}
          </p>
          <DialogFooter>
            <Button variant='secondary' onClick={() => setDeleting(false)}>
              Cancel
            </Button>
            <Button
              variant='destructive'
              onClick={() => {
                setData((previous) => deleteArticle(previous, article, mode));
                setDeleting(false);
                navigate(
                  mode === 'Immediate'
                    ? articleListPath(listContext)
                    : changeRequestPath(
                        listContext,
                        article.kbId,
                        mode === 'Approval' ? 'Awaiting approval' : 'Scheduled'
                      )
                );
                notify(mode === 'Immediate' ? 'Article deleted.' : 'Deletion request recorded.');
              }}
            >
              {mode === 'Immediate' ? 'Delete article' : mode === 'Approval' ? 'Request deletion' : 'Schedule deletion'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <AgentTester open={test} onOpenChange={setTest} article={article} />
      <Dialog open={compare} onOpenChange={setCompare}>
        <DialogContent className='sm:max-w-5xl'>
          <DialogHeader>
            <DialogTitle>Compare stored versions</DialogTitle>
            <DialogDescription>
              Document history is separate from the revision available to AI retrieval.
            </DialogDescription>
          </DialogHeader>
          <div className='grid gap-5 md:grid-cols-2'>
            {[...selectedVersions]
              .sort((a, b) => a - b)
              .map((value) => (
                <section key={value}>
                  <h2 className='mb-3 text-h5'>Version {value}</h2>
                  <pre className='max-h-96 min-h-56 overflow-y-auto whitespace-pre-wrap rounded-sm border p-4 font-sans text-sm'>
                    {['PDF', 'DOCX'].includes(article.format)
                      ? 'Original binary files for historical revisions are not stored in this prototype. Use the current document preview or download when available.'
                      : article.versions.find((v) => v.revision === value)?.content}
                  </pre>
                </section>
              ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setCompare(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={blocker.state === 'blocked'}
        onOpenChange={(value) => {
          if (!value && blocker.state === 'blocked') blocker.reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard unsaved changes?</DialogTitle>
            <DialogDescription>Your article content and metadata changes have not been saved.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant='secondary'
              onClick={() => {
                if (blocker.state === 'blocked') blocker.reset();
              }}
            >
              Keep editing
            </Button>
            <Button
              onClick={() => {
                discard();
                if (blocker.state === 'blocked') blocker.proceed();
              }}
            >
              Discard and leave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
