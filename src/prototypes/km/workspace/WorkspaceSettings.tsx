import { useEffect, useState } from 'react';
import { useBlocker, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FloppyDiskIcon, CalendarBlankIcon, GearIcon, TrashIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Textarea } from '@@/ui/primitives/textarea';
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
import { usePrototype, url } from '@@/prototypes/km/PrototypeContext';
import { Choice, EditorField } from '@@/prototypes/km/components';
import { TagPicker, TagChips } from '@@/prototypes/km/Tags';
import { Surface } from '@@/prototypes/km/shared';
import { formatBytes, now, id, type KnowledgeBase } from '@@/prototypes/km/model';
import { CADENCES, type ReviewCadence } from '@@/prototypes/km/workspace/review-model';
export function WorkspaceSettings({ base }: { base: KnowledgeBase }) {
  const { data, setData, admin, mode, notify } = usePrototype();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const values = {
    name: base.name,
    description: base.description,
    reviewCadence: base.reviewCadence ?? 'quarterly',
    reviewOwner: base.reviewOwner ?? base.tags.Owner ?? '',
    tags: base.tags
  };
  const form = useForm({ defaultValues: values });
  const dirty = form.formState.isDirty;
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      (currentLocation.pathname !== nextLocation.pathname ||
        new URLSearchParams(nextLocation.search).get('tab') !== 'settings')
  );
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  const save = form.handleSubmit((fields) => {
    if (!admin) return;
    const updated: KnowledgeBase = {
      ...base,
      ...fields,
      name: fields.name.trim(),
      reviewOwner: fields.reviewOwner.trim(),
      reviewCadence: fields.reviewCadence as ReviewCadence
    };
    setData((previous) => ({
      ...previous,
      bases: mode === 'Immediate' ? previous.bases.map((row) => (row.id === base.id ? updated : row)) : previous.bases,
      activity: [
        {
          id: id(),
          kbId: base.id,
          name: `Update knowledge base · ${updated.name}`,
          kind: 'Change request',
          status: mode === 'Immediate' ? 'Applied' : mode === 'Approval' ? 'Awaiting approval' : 'Scheduled',
          actor: 'You',
          date: now(),
          proposedBase: updated,
          scheduledFor: mode === 'Scheduled' ? new Date(Date.now() + 86400000).toISOString() : undefined
        },
        ...previous.activity
      ]
    }));
    form.reset(
      mode === 'Immediate' ? { ...fields, name: updated.name, reviewOwner: updated.reviewOwner ?? '' } : values
    );
    notify(
      mode === 'Immediate'
        ? 'Knowledge Base settings saved.'
        : mode === 'Approval'
          ? 'Settings request created. Review it in Change requests.'
          : 'Settings change scheduled for tomorrow.'
    );
  });
  const count = data.articles.filter((article) => article.kbId === base.id).length;
  return (
    <>
      <Form {...form}>
        <form onSubmit={save} className='space-y-4 pb-3'>
          <div className='grid gap-4 xl:grid-cols-[minmax(0,1fr)_352px]'>
            <Surface>
              <section className='space-y-5 p-5'>
                <div>
                  <h2 className='flex items-center gap-2 text-h4'>
                    <GearIcon aria-hidden size={20} />
                    Knowledge Base settings
                  </h2>
                  <p className='mt-2 text-sm text-body-secondary'>
                    Keep the purpose and ownership clear for everyone maintaining this knowledge.
                  </p>
                </div>
                <EditorField form={form} name='name' label='Knowledge Base name' required disabled={!admin} />
                <FormField
                  control={form.control}
                  name='description'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea rows={3} {...field} disabled={!admin} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='tags'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Knowledge Base tags</FormLabel>
                      <FormControl>
                        <div className='space-y-3'>
                          <TagPicker tags={field.value} onChange={field.onChange} disabled={!admin} />
                          <TagChips
                            tags={field.value}
                            compact
                            onRemove={
                              admin
                                ? (key) =>
                                    field.onChange(
                                      Object.fromEntries(Object.entries(field.value).filter(([k]) => k !== key))
                                    )
                                : undefined
                            }
                          />
                        </div>
                      </FormControl>
                      <p className='text-xs text-body-secondary'>
                        These tags describe this knowledge base. They are not inherited by its articles.
                      </p>
                    </FormItem>
                  )}
                />
              </section>
            </Surface>
            <Surface>
              <section className='space-y-5 p-5'>
                <div>
                  <h2 className='flex items-center gap-2 text-h4'>
                    <CalendarBlankIcon aria-hidden size={20} />
                    Review rhythm
                  </h2>
                  <p className='mt-2 text-sm text-body-secondary'>
                    Choose the default review period and who is responsible for checking content and synchronization.
                  </p>
                </div>
                <FormField
                  control={form.control}
                  name='reviewCadence'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Review cadence</FormLabel>
                      <FormControl>
                        <Choice
                          label='Review cadence'
                          value={field.value}
                          onChange={field.onChange}
                          disabled={!admin}
                          options={CADENCES}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <EditorField form={form} name='reviewOwner' label='Review owner' disabled={!admin} />
                <p className='rounded-sm bg-surface-subtle p-3 text-sm text-body-secondary'>
                  This sets your default review window. Reviews are marked complete manually; no reminder or automatic
                  sync is scheduled.
                </p>
              </section>
            </Surface>
          </div>
          <Surface>
            <section className='flex flex-wrap items-center justify-between gap-5 p-5'>
              <div>
                <h2 className='text-h5'>Capacity configuration</h2>
                <p className='mt-2 text-sm text-body-secondary'>
                  Storage limit: {formatBytes(base.storageLimit)} · Article limit: {base.articleLimit.toLocaleString()}{' '}
                  · Type: {base.type}
                </p>
                <p className='mt-2 text-xs text-body-secondary'>
                  Limits are sample configuration and cannot be adjusted from this prototype.
                </p>
              </div>
              <div className='flex gap-3'>
                <Button type='button' variant='secondary' onClick={() => form.reset(values)} disabled={!dirty}>
                  Cancel changes
                </Button>
                {admin && (
                  <Button type='submit' disabled={!dirty}>
                    <FloppyDiskIcon aria-hidden />
                    {mode === 'Approval'
                      ? 'Submit settings for approval'
                      : mode === 'Scheduled'
                        ? 'Schedule settings change'
                        : 'Save settings'}
                  </Button>
                )}
              </div>
            </section>
          </Surface>
          {admin && (
            <div className='flex flex-wrap items-center justify-between gap-3 rounded-md border border-neutral-200 px-5 py-4'>
              <div>
                <h2 className='text-base font-semibold'>Delete this knowledge base</h2>
                <p className='mt-1 text-sm text-body-secondary'>
                  A knowledge base must be empty before it can be deleted.
                </p>
              </div>
              <Button type='button' variant='destructive-ghost' disabled={dirty} onClick={() => setDeleting(true)}>
                <TrashIcon aria-hidden />
                Delete knowledge base
              </Button>
            </div>
          )}
        </form>
      </Form>
      <Dialog open={deleting} onOpenChange={setDeleting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete {base.name}?</DialogTitle>
            <DialogDescription>
              {count} article(s) belong to this knowledge base. Delete the articles first. Empty KB deletion is
              immediate-only in this prototype.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='secondary' onClick={() => setDeleting(false)}>
              Cancel
            </Button>
            <Button
              variant='destructive'
              disabled={count > 0 || mode !== 'Immediate'}
              onClick={() => {
                setData((previous) => ({ ...previous, bases: previous.bases.filter((row) => row.id !== base.id) }));
                navigate(url('/knowledge-bases'));
                notify('Empty knowledge base deleted.');
              }}
            >
              Delete knowledge base
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') blocker.reset();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Discard unsaved settings?</DialogTitle>
            <DialogDescription>Your Knowledge Base and review settings have not been saved.</DialogDescription>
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
                form.reset(values);
                if (blocker.state === 'blocked') blocker.proceed();
              }}
            >
              Discard and leave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
