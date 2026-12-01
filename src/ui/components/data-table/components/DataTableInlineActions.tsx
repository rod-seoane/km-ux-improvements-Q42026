import { cn } from '@@/lib/utils';
import { Button } from '@@/ui/primitives/button';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';

import type { ActionItem } from '@@/ui/components/data-table/columns';

export type DataTableInlineActionsProps = {
  actions: ActionItem[];
};

/**
 * Render a row's `ActionItem`s as a row of icon buttons inline in the cell,
 * rather than collapsed behind a DropdownMenu. Each button's hoverable
 * tooltip shows the action's label so the icons stay accessible to mouse
 * users; screen readers get the same string via `aria-label`.
 *
 * Use via `column.meta.actionsLayout: 'inline'`. Best when there are only 1–2
 * actions and the icons are immediately recognisable (Edit pencil, Delete
 * trash, etc.) — for 3+ actions the menu layout is less visually cluttered.
 */
export function DataTableInlineActions({ actions }: DataTableInlineActionsProps) {
  if (actions.length === 0) return null;
  return (
    <div className='inline-flex items-center gap-1'>
      {actions.map((action, i) => (
        <Tooltip key={`${action.label}-${i}`} delayDuration={500}>
          <TooltipTrigger asChild>
            <Button
              variant='plain'
              size='icon-xs'
              aria-label={action.label}
              disabled={action.disabled}
              onClick={(e) => {
                e.stopPropagation();
                action.onClick();
              }}
              className={cn(
                action.destructive
                  ? 'text-destructive border-destructive/30 hover:border-destructive/50 hover:text-destructive'
                  : 'text-action-primary border-action-primary-200 hover:border-action-primary-300'
              )}
            >
              {action.icon ?? action.label}
            </Button>
          </TooltipTrigger>
          <TooltipContent>{action.label}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
