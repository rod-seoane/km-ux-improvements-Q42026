import { DotsThreeIcon, type IconWeight } from '@phosphor-icons/react';

import { Button } from '@@/ui/primitives/button';
import { DropdownMenu } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuContent } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuItem } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuTrigger } from '@@/ui/primitives/dropdown-menu';
import { cn } from '@@/lib/utils';

import type { ActionItem } from '@@/ui/components/data-table/columns';

export type DataTableActionsCellProps = {
  actions: ActionItem[];
  /** Merged onto the kebab trigger, e.g. to recolour it to match a neighbouring action. */
  triggerClassName?: string;
  /** Weight of the kebab icon. Defaults to bold. */
  iconWeight?: IconWeight;
  /** Optional typography for the action labels. */
  itemClassName?: string;
};

export function DataTableActionsCell({
  actions,
  triggerClassName,
  iconWeight = 'bold',
  itemClassName
}: DataTableActionsCellProps) {
  if (actions.length === 0) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='plain'
          size='icon-xs'
          aria-label='Open menu'
          className={triggerClassName}
          onClick={(e) => e.stopPropagation()}
        >
          <DotsThreeIcon size={16} aria-hidden weight={iconWeight} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' onClick={(e) => e.stopPropagation()}>
        {actions.map((action, i) => (
          <DropdownMenuItem
            key={`${action.label}-${i}`}
            disabled={action.disabled}
            onSelect={() => action.onClick()}
            className={cn(action.destructive && 'text-destructive focus:text-destructive', itemClassName)}
          >
            {action.icon}
            {action.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
