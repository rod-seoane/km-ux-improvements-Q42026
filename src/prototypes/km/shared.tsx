import { useState, type ReactNode, type ComponentProps } from 'react';
import {
  CheckCircleIcon,
  ClockIcon,
  WarningCircleIcon,
  DotOutlineIcon,
  SquaresFourIcon,
  ListBulletsIcon,
  MagnifyingGlassIcon
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { PageLayout } from '@@/ui/layouts/PageLayout/PageLayout';
import { Card } from '@@/ui/primitives/card';
import { CardContent } from '@@/ui/primitives/card';
import { Button } from '@@/ui/primitives/button';
import { Input } from '@@/ui/primitives/input';
import { Badge } from '@@/ui/primitives/badge';
import { Dialog } from '@@/ui/primitives/dialog';
import { DialogContent } from '@@/ui/primitives/dialog';
import { DialogHeader } from '@@/ui/primitives/dialog';
import { DialogTitle } from '@@/ui/primitives/dialog';
import { DialogDescription } from '@@/ui/primitives/dialog';
import { DialogFooter } from '@@/ui/primitives/dialog';
import { cn } from '@@/lib/utils';
import { timestamp, type KnowledgeBase, type PrototypeState } from '@@/prototypes/km/model';
import { usePrototype, url } from '@@/prototypes/km/PrototypeContext';
import { synchronize, synchronizeBases } from '@@/prototypes/km/model';
export const actionText = 'text-text-on-transparent hover:underline font-semibold';
export function Surface({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Card className={cn('gap-0 rounded-md border-neutral-300 bg-surface-section py-0 shadow-none', className)}>
      <CardContent className='flex min-h-0 flex-1 flex-col p-0'>{children}</CardContent>
    </Card>
  );
}
export function Page({
  title,
  subtitle,
  actions,
  children,
  crumb
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  crumb?: string;
}) {
  return (
    <PageLayout className='h-full min-h-0 gap-0 bg-(--surface-shell) pt-1'>
      <PageLayout.Header
        title={title}
        subtitle={subtitle}
        actions={actions}
        breadcrumbs={
          <PageLayout.Breadcrumb
            homeHref={url()}
            items={[{ label: 'Knowledge Management', href: url() }, { label: crumb ?? title }]}
          />
        }
      />
      <PageLayout.Body>
        <PageLayout.Content className='flex h-full min-h-0 flex-col'>{children}</PageLayout.Content>
      </PageLayout.Body>
    </PageLayout>
  );
}
export function StateChip({
  value,
  compact = false,
  card = false
}: {
  value: string;
  compact?: boolean;
  card?: boolean;
}) {
  const failure = /fail|reject/i.test(value);
  const pending =
    /pending|await|scheduled|not confirmed/i.test(value) || ((compact || card) && /never synced/i.test(value));
  const success = /^(succeeded|synced|applied|saved|completed|uploaded)$/i.test(value);
  const Icon = compact
    ? DotOutlineIcon
    : failure
      ? WarningCircleIcon
      : pending
        ? ClockIcon
        : success
          ? CheckCircleIcon
          : DotOutlineIcon;
  return (
    <Badge
      variant='outline'
      className={cn(
        'h-5 gap-1 border-transparent px-2 text-caption-read',
        failure
          ? 'bg-error-100 text-error-600'
          : pending
            ? 'bg-warning-100 text-warning-600'
            : success
              ? 'bg-action-primary-100 text-action-primary'
              : 'bg-neutral-100 text-body-secondary',
        compact && 'rounded-sm text-body-primary uppercase',
        card && 'rounded-lg px-3 text-body-primary'
      )}
    >
      <Icon aria-hidden size={12} />
      {value}
    </Badge>
  );
}
export function SectionHeading({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <h2 className='flex items-center gap-2 text-caption-read font-semibold uppercase tracking-wide'>
      {icon}
      {children}
    </h2>
  );
}
export function Metric({
  label,
  value,
  note,
  children
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Surface className='min-w-0 flex-1'>
      <div className='flex min-h-24 flex-col gap-1 p-2'>
        <span className='text-xs font-semibold'>{label}</span>
        <span className='text-h3 font-normal leading-7'>{value}</span>
        <div className='mt-auto text-xs text-body-secondary'>{note}</div>
        {children}
      </div>
    </Surface>
  );
}
export function Search({
  value,
  onChange,
  placeholder = 'Search documents',
  fullWidth = false
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  fullWidth?: boolean;
}) {
  return (
    <div className={cn('relative w-full', !fullWidth && 'max-w-sm')}>
      <Input
        aria-label={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className='h-9 pr-9'
      />
      <MagnifyingGlassIcon aria-hidden className='absolute right-2 top-2.5 size-4 text-body-secondary' />
    </div>
  );
}
export function ViewSwitch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div
      className='flex h-9 items-center gap-1 rounded-sm border border-neutral-200 p-1'
      role='group'
      aria-label='Display articles and knowledge bases'
    >
      {[
        { name: 'table', label: 'Table view', icon: ListBulletsIcon },
        { name: 'cards', label: 'Card view', icon: SquaresFourIcon }
      ].map((item) => (
        <Button
          key={item.name}
          variant={value === item.name ? 'secondary' : 'ghost'}
          size='icon-xs'
          aria-label={item.label}
          aria-pressed={value === item.name}
          onClick={() => onChange(item.name)}
        >
          <item.icon aria-hidden />
        </Button>
      ))}
    </div>
  );
}
export function SyncButton({
  base,
  primary = false,
  size,
  triggerLabel
}: {
  base?: KnowledgeBase;
  primary?: boolean;
  size?: ComponentProps<typeof Button>['size'];
  triggerLabel?: ReactNode;
}) {
  const { admin, setData, fail, notify } = usePrototype();
  const [open, setOpen] = useState(false);
  if (!admin) return null;
  return (
    <>
      <Button variant={primary ? 'primary' : 'secondary'} size={size} onClick={() => setOpen(true)}>
        {triggerLabel ?? `Sync ${base ? 'articles' : 'knowledge bases'}`}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sync {base ? 'articles' : 'knowledge bases'}?</DialogTitle>
            <DialogDescription>
              Reconcile information from Connect into CxPortal. This operation may overwrite corresponding information
              in CxPortal.
            </DialogDescription>
          </DialogHeader>
          <p className='text-sm'>
            Scope: {base?.name ?? 'All knowledge bases in Pronetx Demo Org'}. This local prototype simulates the result;
            it does not contact Connect.
          </p>
          <p className='text-sm text-body-secondary'>
            Synchronization does not approve pending changes or confirm AI retrieval availability.
          </p>
          <DialogFooter>
            <Button variant='secondary' onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setData((previous) => (base ? synchronize(previous, base.id, fail) : synchronizeBases(previous, fail)));
                setOpen(false);
                notify(
                  fail
                    ? 'Synchronization completed with errors. Review Sync Activity.'
                    : 'Synchronization completed. AI retrieval readiness is not confirmed.'
                );
              }}
            >
              Run synchronization
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function baseSync(data: PrototypeState, base: KnowledgeBase) {
  return data.activity.find((a) => a.kbId === base.id && a.kind === 'Synchronization');
}
export function SyncSummary({ base }: { base: KnowledgeBase }) {
  const { data } = usePrototype();
  const latest = baseSync(data, base);
  return (
    <div className='min-w-0 space-y-2'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <SectionHeading>Synchronization</SectionHeading>
        <StateChip value={latest?.status ?? (base.lastSync ? 'No recorded attempt' : 'Never synced')} />
      </div>
      <p className='text-xs text-body-secondary'>Last successful sync: {timestamp(base.lastSync)}</p>
      <p className='text-xs text-body-secondary'>Latest attempt: {timestamp(latest?.date)}</p>
    </div>
  );
}
export function Empty({ title = 'No results', children }: { title?: string; children?: ReactNode }) {
  return (
    <div className='p-10 text-center'>
      <h2 className='text-h4'>{title}</h2>
      <div className='mt-3 text-sm text-body-secondary'>
        {children ?? (
          <Link className={actionText} to={url()}>
            Back to All Documents
          </Link>
        )}
      </div>
    </div>
  );
}

/** A collection keeps its production page frame globally and fits directly into a KB workspace tab. */
export function CollectionFrame({ embedded = false, ...props }: ComponentProps<typeof Page> & { embedded?: boolean }) {
  return embedded ? <div className='flex h-full min-h-0 flex-col'>{props.children}</div> : <Page {...props} />;
}
