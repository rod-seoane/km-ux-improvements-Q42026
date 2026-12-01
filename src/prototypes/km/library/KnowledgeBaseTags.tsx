import { useState } from 'react';
import { PlusCircleIcon } from '@phosphor-icons/react';
import { Button } from '@@/ui/primitives/button';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';
import { TagPicker, TagChips } from '@@/prototypes/km/Tags';
import { usePrototype } from '@@/prototypes/km/PrototypeContext';
import { id, now, type KnowledgeBase } from '@@/prototypes/km/model';
export function KnowledgeBaseTags({ base }: { base: KnowledgeBase }) {
  const { admin, mode, setData, notify } = usePrototype();
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  return (
    <section aria-label='Knowledge Base Tags' className='mt-2 space-y-4 border-t border-neutral-200 pt-5'>
      <h2 className='text-h4'>Knowledge Base Tags</h2>
      <TagChips
        tags={base.tags}
        compact
        onRemove={
          admin
            ? (key) => setDraft(Object.fromEntries(Object.entries(base.tags).filter(([name]) => name !== key)))
            : undefined
        }
      />
      {admin && (
        <Button variant='ghost' size='xs' onClick={() => setDraft(base.tags)}>
          <PlusCircleIcon aria-hidden />
          Add Tags
        </Button>
      )}
      <p className='text-xs text-body-secondary'>
        Stored separately from article tags. Articles do not inherit these tags.
      </p>
      <Dialog
        open={draft !== null}
        onOpenChange={(open) => {
          if (!open) setDraft(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Knowledge Base Tags</DialogTitle>
            <DialogDescription>Update tags for {base.name}. Article tags remain unchanged.</DialogDescription>
          </DialogHeader>
          <TagPicker tags={draft ?? {}} onChange={setDraft} />
          <TagChips
            tags={draft ?? {}}
            onRemove={(key) =>
              setDraft((previous) =>
                Object.fromEntries(Object.entries(previous ?? {}).filter(([name]) => name !== key))
              )
            }
          />
          <DialogFooter>
            <Button variant='secondary' onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!draft || !admin) return;
                const updated = { ...base, tags: draft };
                setData((previous) => ({
                  ...previous,
                  bases:
                    mode === 'Immediate'
                      ? previous.bases.map((row) => (row.id === base.id ? updated : row))
                      : previous.bases,
                  activity: [
                    {
                      id: id(),
                      kbId: base.id,
                      name: `Update knowledge base tags · ${base.name}`,
                      kind: 'Change request',
                      status:
                        mode === 'Immediate' ? 'Applied' : mode === 'Approval' ? 'Awaiting approval' : 'Scheduled',
                      actor: 'You',
                      date: now(),
                      proposedBase: updated,
                      scheduledFor: mode === 'Scheduled' ? new Date(Date.now() + 86400000).toISOString() : undefined
                    },
                    ...previous.activity
                  ]
                }));
                notify(
                  mode === 'Immediate' ? 'Knowledge Base tags saved.' : 'Knowledge Base tag change request created.'
                );
                setDraft(null);
              }}
            >
              {mode === 'Immediate'
                ? 'Save KB tags'
                : mode === 'Approval'
                  ? 'Submit for approval'
                  : 'Schedule tag change'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
