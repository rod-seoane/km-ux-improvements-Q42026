import { Collapsible } from '@@/ui/primitives/collapsible';
import { CollapsibleContent } from '@@/ui/primitives/collapsible';
import { CollapsibleTrigger } from '@@/ui/primitives/collapsible';
import { CaretDownIcon, CaretRightIcon } from '@phosphor-icons/react';

interface CollapsibleSectionProps {
  label: string;
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
}

export function CollapsibleSection({
  label,
  children,
  open,
  onOpenChange,
  defaultOpen = false
}: CollapsibleSectionProps) {
  const controlled = open !== undefined;

  return (
    <Collapsible {...(controlled ? { open, onOpenChange } : { defaultOpen })}>
      <CollapsibleTrigger className='group flex w-full flex-col gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors'>
        <div className='flex items-center gap-2'>
          <span className='group-data-[state=open]:hidden'>
            <CaretRightIcon className='size-4 shrink-0' />
          </span>
          <span className='hidden group-data-[state=open]:inline'>
            <CaretDownIcon className='size-4 shrink-0' />
          </span>
          <span className='shrink-0'>{label}</span>
        </div>
        <hr className='w-full border-neutral-200 group-data-[state=closed]:hidden' />
      </CollapsibleTrigger>
      <CollapsibleContent className='space-y-4 pt-4'>{children}</CollapsibleContent>
    </Collapsible>
  );
}
