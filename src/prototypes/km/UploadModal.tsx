import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CloudArrowUpIcon, PlusCircleIcon, TrashIcon, CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';
import { Button } from '@@/ui/primitives/button';
import { Input } from '@@/ui/primitives/input';
import { Progress } from '@@/ui/primitives/progress';
import { Checkbox } from '@@/ui/primitives/checkbox';
import { Label } from '@@/ui/primitives/label';
import { Form } from '@@/ui/primitives/form';
import { FormField } from '@@/ui/primitives/form';
import { FormItem } from '@@/ui/primitives/form';
import { FormControl } from '@@/ui/primitives/form';
import { FormLabel } from '@@/ui/primitives/form';
import { FormMessage } from '@@/ui/primitives/form';
import { DataTable, type ColumnDef } from '@@/ui/components/data-table';
import { Choice } from '@@/prototypes/km/components';
import { Metric, StateChip } from '@@/prototypes/km/shared';
import { usePrototype, emptyArticle, url, changeRequestPath } from '@@/prototypes/km/PrototypeContext';
import { formatBytes, submitArticle, uniqueArticleName } from '@@/prototypes/km/model';
interface QueueItem {
  id: string;
  file: File;
  name: string;
  format: string;
  status: string;
  error?: string;
  retryable?: boolean;
}
export function UploadModal({
  open,
  onClose,
  initialKb = '',
  workspaceContext
}: {
  open: boolean;
  onClose: () => void;
  initialKb?: string;
  workspaceContext?: string;
}) {
  const { data, setData, setFiles, admin, mode } = usePrototype();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [stage, setStage] = useState<'queue' | 'uploading' | 'complete'>('queue');
  const [progress, setProgress] = useState(0);
  const [confirmClose, setConfirmClose] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [destination, setDestination] = useState('');
  const input = useRef<HTMLInputElement | null>(null);
  const cancelled = useRef(false);
  const runGeneration = useRef(0);
  const failedOnce = useRef(new Set<string>());
  const form = useForm({ defaultValues: { kbId: initialKb } });
  useEffect(() => {
    if (open) {
      runGeneration.current++;
      form.reset({ kbId: initialKb });
      setQueue([]);
      setStage('queue');
      setDestination('');
      setProgress(0);
      setConfirmClose(false);
      cancelled.current = false;
      failedOnce.current.clear();
    }
  }, [open, initialKb, form]);
  useEffect(
    () => () => {
      cancelled.current = true;
    },
    []
  );
  const close = () => {
    if (stage === 'uploading') {
      setConfirmClose(true);
      return;
    }
    onClose();
  };
  const enqueue = (files: FileList | null) => {
    if (!files?.length) return;
    setStage('queue');
    setQueue((previous) => {
      const names = new Set([
        ...data.articles.filter((a) => a.kbId === form.getValues('kbId')).map((a) => a.name),
        ...previous.map((item) => item.name)
      ]);
      return [
        ...previous,
        ...Array.from(files).map((file) => {
          const format = file.name.split('.').pop()?.toUpperCase() ?? '';
          const error = !['TXT', 'HTML', 'PDF', 'DOCX'].includes(format)
            ? 'Unsupported file type. Use TXT, HTML, PDF or DOCX.'
            : file.size > 1048576
              ? 'File exceeds the 1 MB limit.'
              : undefined;
          const name = uniqueArticleName(file.name, names);
          names.add(name);
          return { id: crypto.randomUUID(), file, name, format, status: error ? 'Invalid' : 'Ready', error };
        })
      ];
    });
  };
  const run = async (retry = false) => {
    if (!admin) return;
    const generation = ++runGeneration.current;
    const values = await form.trigger('kbId');
    if (!values) return;
    const kbId = destination || form.getValues('kbId');
    setDestination(kbId);
    cancelled.current = false;
    setStage('uploading');
    setProgress(0);
    const targets = queue.filter((item) => (retry ? item.retryable : ['Ready', 'Cancelled'].includes(item.status)));
    let completed = 0;
    const names = new Set(data.articles.filter((a) => a.kbId === kbId).map((a) => a.name));
    for (const item of targets) {
      if (cancelled.current) break;
      setQueue((previous) =>
        previous.map((row) => (row.id === item.id ? { ...row, status: 'Uploading', error: undefined } : row))
      );
      await new Promise((resolve) => setTimeout(resolve, 300));
      if (generation !== runGeneration.current) return;
      if (cancelled.current) break;
      try {
        if (simulateFailure && !failedOnce.current.has(item.id)) {
          failedOnce.current.add(item.id);
          throw new Error('Network error — retry when connection is restored.');
        }
        const content = ['TXT', 'HTML'].includes(item.format)
          ? await item.file.text()
          : 'Preview or download the original document.';
        if (cancelled.current) break;
        const name = uniqueArticleName(item.name, names);
        names.add(name);
        const article = {
          ...emptyArticle(kbId),
          id: item.id,
          name,
          content,
          format: item.format as 'TXT' | 'HTML' | 'PDF' | 'DOCX',
          size: item.file.size
        };
        setData((previous) => submitArticle(previous, article, mode));
        setFiles((previous) => ({ ...previous, [item.id]: item.file }));
        setQueue((previous) =>
          previous.map((row) =>
            row.id === item.id
              ? {
                  ...row,
                  name,
                  status: mode === 'Immediate' ? 'Uploaded' : mode === 'Approval' ? 'Awaiting approval' : 'Scheduled',
                  retryable: false,
                  error: undefined
                }
              : row
          )
        );
      } catch (error) {
        setQueue((previous) =>
          previous.map((row) =>
            row.id === item.id
              ? {
                  ...row,
                  status: 'Failed',
                  error: error instanceof Error ? error.message : 'Unable to read file.',
                  retryable: true
                }
              : row
          )
        );
      }
      completed++;
      setProgress(Math.round((completed / targets.length) * 100));
    }
    if (generation !== runGeneration.current) return;
    setQueue((previous) =>
      previous.map((row) =>
        ['Ready', 'Uploading'].includes(row.status)
          ? { ...row, status: 'Cancelled', error: 'Upload cancelled. Completed files were retained.', retryable: true }
          : row
      )
    );
    setStage('complete');
  };
  const ready = queue.filter((item) => ['Ready', 'Cancelled'].includes(item.status)).length;
  const errors = queue.filter((item) => ['Invalid', 'Failed', 'Cancelled'].includes(item.status));
  const succeeded = queue.filter((item) => ['Uploaded', 'Awaiting approval', 'Scheduled'].includes(item.status));
  const columns: ColumnDef<QueueItem>[] = [
    {
      accessorKey: 'name',
      header: 'Article Title',
      cell: ({ row }) => (
        <div>
          <p className='font-semibold'>{row.original.name}</p>
          {row.original.error && <p className='mt-1 text-xs text-error-600'>{row.original.error}</p>}
        </div>
      )
    },
    { accessorKey: 'format', header: 'File Type', size: 85 },
    {
      id: 'size',
      header: 'Size',
      size: 90,
      accessorFn: (item) => item.file.size,
      cell: ({ getValue }) => formatBytes(Number(getValue()))
    },
    {
      id: 'status',
      header: '',
      size: 130,
      enableSorting: false,
      cell: ({ row }) =>
        stage === 'queue' ? (
          <Button
            variant='ghost'
            size='icon-xs'
            aria-label={`Remove ${row.original.name}`}
            onClick={() => setQueue((previous) => previous.filter((item) => item.id !== row.original.id))}
          >
            <TrashIcon aria-hidden />
          </Button>
        ) : (
          <StateChip value={row.original.status} />
        )
    }
  ];
  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!value) close();
        }}
      >
        <DialogContent
          className='max-h-[90vh] gap-4 p-4 sm:max-w-[701px]'
          onInteractOutside={(event) => {
            if (stage === 'uploading') event.preventDefault();
          }}
        >
          <DialogHeader className='border-b pb-3'>
            <DialogTitle className='text-h5 font-normal'>Upload Multiple Files</DialogTitle>
            <DialogDescription>
              {stage === 'uploading'
                ? 'Uploading your documents'
                : stage === 'complete'
                  ? 'Review the results of this batch.'
                  : 'Select the destination and prepare your files before uploading.'}
            </DialogDescription>
          </DialogHeader>
          {stage === 'queue' && (
            <>
              <Form {...form}>
                <form onSubmit={(event) => event.preventDefault()}>
                  <FormField
                    control={form.control}
                    name='kbId'
                    rules={{ required: 'Select a knowledge base' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Knowledge Base</FormLabel>
                        <FormControl>
                          <Choice
                            label='Upload destination'
                            value={field.value}
                            disabled={succeeded.length > 0}
                            onChange={field.onChange}
                            options={data.bases
                              .filter((base) => base.type === 'External')
                              .map((base) => ({ value: base.id, label: base.name }))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
              <div>
                <h3 className='text-base'>Upload Content</h3>
                <p className='mt-2 text-xs text-body-secondary'>
                  Supported formats: TXT, HTML, PDF, DOCX · Size limit per file: 1 MB.
                </p>
              </div>
              <div
                onDragOver={(event) => {
                  if (event.dataTransfer.types.includes('Files')) {
                    event.preventDefault();
                    setDragging(true);
                  }
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  enqueue(event.dataTransfer.files);
                }}
                className={
                  dragging
                    ? 'rounded-sm border border-action-primary bg-action-primary-100'
                    : 'rounded-sm border border-dashed border-action-primary bg-surface-subtle'
                }
              >
                <Input
                  ref={input}
                  type='file'
                  multiple
                  accept='.txt,.html,.pdf,.docx'
                  className='sr-only'
                  aria-label='Choose files to upload'
                  onChange={(event) => {
                    enqueue(event.target.files);
                    event.target.value = '';
                  }}
                />
                <Button
                  variant='ghost'
                  fullWidth
                  className={queue.length ? 'h-20 flex-col gap-1' : 'h-52 flex-col gap-2'}
                  onClick={() => input.current?.click()}
                >
                  {!queue.length && <CloudArrowUpIcon aria-hidden className='mb-3 size-16!' />}
                  <span className='font-semibold'>Drag &amp; Drop your files here</span>
                  <span className='text-xs font-normal text-body-primary'>or click to browse</span>
                </Button>
              </div>
              {queue.length > 0 && (
                <>
                  <div className='flex items-center justify-between'>
                    <div>
                      <h3 className='text-base'>Upload Queue ({queue.length})</h3>
                      <p className='mt-1 text-xs text-body-secondary'>
                        {ready} files ready · {errors.length} errors
                      </p>
                    </div>
                    <Button variant='ghost' size='xs' onClick={() => input.current?.click()}>
                      <PlusCircleIcon aria-hidden />
                      Add more files
                    </Button>
                  </div>
                  {queue.length > 100 && (
                    <p role='alert' className='text-sm text-warning-600'>
                      You’re uploading {queue.length} files. Large batches may take a few minutes.
                    </p>
                  )}
                  <div className='max-h-64 overflow-y-auto'>
                    <DataTable
                      naturalHeight
                      data={queue}
                      columns={columns}
                      classOverrides={{ cell: 'text-sm py-2', header: 'bg-neutral-100 [&_tr]:bg-neutral-100' }}
                    />
                  </div>
                </>
              )}
              <div className='flex items-center gap-2'>
                <Checkbox
                  id='simulate-upload-failure'
                  checked={simulateFailure}
                  onCheckedChange={(value) => setSimulateFailure(value === true)}
                />
                <Label htmlFor='simulate-upload-failure' className='text-xs'>
                  Simulate a recoverable upload error
                </Label>
              </div>
              <DialogFooter className='border-t pt-4'>
                <Button variant='ghost' onClick={close}>
                  Cancel
                </Button>
                <Button
                  disabled={!ready || !admin}
                  onClick={() => {
                    run().catch(() => setStage('complete'));
                  }}
                >
                  Save to Knowledge Base
                </Button>
              </DialogFooter>
            </>
          )}
          {stage === 'uploading' && (
            <div className='space-y-5 rounded-sm border border-action-primary p-4'>
              <div className='flex items-center justify-between'>
                <h3 className='text-base'>Progress</h3>
                <Button variant='ghost' size='xs' onClick={() => setConfirmClose(true)}>
                  Cancel upload
                </Button>
              </div>
              <CloudArrowUpIcon aria-hidden size={48} className='mx-auto text-action-primary' />
              <p className='text-sm'>{queue.find((item) => item.status === 'Uploading')?.name}</p>
              <Progress max={100} value={progress} />
              <p className='text-center text-xs text-body-secondary'>
                {progress}% · {succeeded.length} of {queue.length} processed
              </p>
              <p className='text-xs text-body-secondary'>Completed files are retained as the batch processes.</p>
            </div>
          )}
          {stage === 'complete' && (
            <>
              <h3 className='flex items-center gap-2 text-h5'>
                {errors.length ? <WarningCircleIcon aria-hidden /> : <CheckCircleIcon aria-hidden />}Bulk upload{' '}
                {errors.length ? 'completed with errors' : 'completed'}
              </h3>
              <div className='flex max-w-xs gap-3'>
                <Metric label='Processed' value={succeeded.length} />
                <Metric label='Failed / cancelled' value={errors.length} />
              </div>
              <p className='text-sm'>
                {mode === 'Immediate'
                  ? 'Uploaded · indexing status unknown'
                  : mode === 'Approval'
                    ? 'Changes submitted for approval. Content is not yet applied.'
                    : 'Changes scheduled for tomorrow. Content is not yet applied.'}
              </p>
              <div className='max-h-64 overflow-y-auto'>
                <DataTable
                  naturalHeight
                  data={queue}
                  columns={columns}
                  classOverrides={{ cell: 'text-sm py-2', header: 'bg-neutral-100 [&_tr]:bg-neutral-100' }}
                />
              </div>
              <DialogFooter className='border-t pt-4'>
                {errors.some((item) => item.retryable) && (
                  <Button
                    variant='secondary'
                    onClick={() => {
                      run(true).catch(() => setStage('complete'));
                    }}
                  >
                    Retry failed files
                  </Button>
                )}
                <Button variant='secondary' asChild>
                  <Link
                    onClick={onClose}
                    to={
                      mode !== 'Immediate'
                        ? changeRequestPath(
                            workspaceContext ?? '',
                            destination,
                            mode === 'Approval' ? 'Awaiting approval' : 'Scheduled'
                          )
                        : workspaceContext
                          ? url(
                              `/knowledge-bases/${destination}?tab=articles${new URLSearchParams(workspaceContext.split('?')[1]).get('period') ? '&period=' + new URLSearchParams(workspaceContext.split('?')[1]).get('period') : ''}`
                            )
                          : url(`?kb=${destination}`)
                    }
                  >
                    {mode === 'Immediate' ? 'View articles' : 'View change requests'}
                  </Link>
                </Button>
                <Button onClick={close}>Done</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={confirmClose} onOpenChange={setConfirmClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel remaining uploads?</DialogTitle>
            <DialogDescription>
              Completed files will be kept. In-progress and queued files will be cancelled.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='secondary' onClick={() => setConfirmClose(false)}>
              Keep uploading
            </Button>
            <Button
              onClick={() => {
                cancelled.current = true;
                setConfirmClose(false);
                setStage('complete');
              }}
            >
              Cancel remaining uploads
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
