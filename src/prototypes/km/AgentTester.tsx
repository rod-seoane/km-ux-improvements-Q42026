import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@@/ui/primitives/button';
import { Badge } from '@@/ui/primitives/badge';
import { Form } from '@@/ui/primitives/form';
import { Sheet } from '@@/ui/primitives/sheet';
import { SheetContent } from '@@/ui/primitives/sheet';
import { SheetHeader } from '@@/ui/primitives/sheet';
import { SheetTitle } from '@@/ui/primitives/sheet';
import { SheetDescription } from '@@/ui/primitives/sheet';
import { Choice, EditorField } from '@@/prototypes/km/components';
import { usePrototype } from '@@/prototypes/km/PrototypeContext';
import type { Article } from '@@/prototypes/km/model';
export function AgentTester({
  open,
  onOpenChange,
  article
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  article: Article;
}) {
  const { admin } = usePrototype();
  const returnFocus = useRef<HTMLElement | null>(null);
  const interactedOutside = useRef(false);
  const [agent, setAgent] = useState('support');
  const [version, setVersion] = useState('published');
  const [messages, setMessages] = useState<{ from: string; text: string }[]>([]);
  const form = useForm({ defaultValues: { message: '' } });
  const send = form.handleSubmit(({ message }) => {
    setMessages((previous) => [
      ...previous,
      { from: 'You', text: message },
      {
        from: 'Sample agent',
        text: `Simulated response for “${message}”. This panel demonstrates the testing experience. It does not contact QIC or validate retrieval of “${article.name}”.`
      }
    ]);
    form.reset();
  });
  return (
    <Sheet modal={false} open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        className='w-full overflow-y-auto p-6 sm:max-w-lg motion-reduce:animate-none!'
        onOpenAutoFocus={() => {
          returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          interactedOutside.current = false;
        }}
        onInteractOutside={() => {
          interactedOutside.current = true;
        }}
        onCloseAutoFocus={(event) => {
          if (!interactedOutside.current && returnFocus.current?.isConnected) {
            event.preventDefault();
            returnFocus.current.focus();
          }
        }}
      >
        <SheetHeader className='p-0'>
          <SheetTitle className='text-lg'>Test agent</SheetTitle>
          <SheetDescription>Stay in your article while exploring a conversation.</SheetDescription>
        </SheetHeader>
        <div className='min-h-0 space-y-4'>
          <Badge variant='warning'>Simulated tester</Badge>
          <details className='rounded-sm border p-3 text-sm'>
            <summary className='cursor-pointer font-semibold'>Sample source and revision preview</summary>
            <p className='mt-3'>
              {article.name} · Stored version {article.versions.length}
            </p>
            <blockquote className='mt-2 border-l-2 pl-3 text-body-secondary'>
              {article.content.replace(/<[^>]*>/g, '').slice(0, 240)}
            </blockquote>
            <p className='mt-2 text-xs text-body-secondary'>
              Sample context only. This does not establish which source or revision a live agent retrieved.
            </p>
          </details>
          <p className='text-body-secondary'>
            Context: {article.name}. The agent is selected independently; the article association does not assign it.
          </p>
          {!admin ? (
            <p>QIC testing requires separate permission. This reader scenario does not include tester access.</p>
          ) : (
            <>
              <div className='grid gap-3'>
                <Choice
                  label='Agent'
                  value={agent}
                  onChange={(value) => {
                    setAgent(value);
                    setMessages([]);
                  }}
                  options={[
                    { value: 'support', label: 'Customer support agent' },
                    { value: 'billing', label: 'Billing assistance agent' }
                  ]}
                />
                <Choice
                  label='Agent version'
                  value={version}
                  onChange={(value) => {
                    setVersion(value);
                    setMessages([]);
                  }}
                  options={[
                    { value: 'published', label: 'Version 3 · Published' },
                    { value: 'saved', label: 'Version 4 · Saved' }
                  ]}
                />
              </div>
              <p className='rounded-md border p-3 text-caption-read'>
                The real tester uses knowledge available to the selected agent. Saved updates and indexed revisions
                cannot be confirmed by this prototype.
              </p>
              <div
                role='log'
                aria-live='polite'
                aria-label='Test conversation'
                className='min-h-64 space-y-3 rounded-md bg-surface-secondary p-4'
              >
                {messages.length ? (
                  messages.map((m, index) => (
                    <div key={index} className='rounded-md border bg-card p-3'>
                      <p className='mb-1 text-caption-read font-semibold'>{m.from}</p>
                      <p>{m.text}</p>
                    </div>
                  ))
                ) : (
                  <p className='text-body-secondary'>Ask a sample question to explore the panel.</p>
                )}
              </div>
              <Form {...form}>
                <form onSubmit={send} className='space-y-3'>
                  <EditorField form={form} name='message' label='Message' required />
                  <div className='flex justify-between'>
                    <Button variant='secondary' type='button' onClick={() => setMessages([])}>
                      New conversation
                    </Button>
                    <Button type='submit'>Send message</Button>
                  </div>
                </form>
              </Form>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
