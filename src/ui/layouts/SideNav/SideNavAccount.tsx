import { CaretUpDownIcon, SignOutIcon, UserCircleIcon } from '@phosphor-icons/react';
import { cn } from '@@/lib/utils';
import { Button } from '@@/ui/primitives/button';
import { DropdownMenu } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuContent } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuItem } from '@@/ui/primitives/dropdown-menu';
import { DropdownMenuTrigger } from '@@/ui/primitives/dropdown-menu';
import { useSideNavContext } from './SideNavContext';
import { SIDENAV_ICON_SIZE, sideNavRow } from './row-styles';

export interface SideNavAccountProps {
  email: string;
  onSignOut: () => void;
}

/**
 * Signed-in account row pinned to the bottom of the side nav (Figma mock
 * 6742:105185 › Sidebar › Account). Opens a menu with the sign-out action.
 */
export function SideNavAccount({ email, onSignOut }: SideNavAccountProps) {
  const { isExpanded } = useSideNavContext();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type='button'
          variant={null}
          size={null}
          aria-label={`Account menu for ${email}`}
          data-slot='sidenav-account'
          className={cn(
            sideNavRow({ layout: isExpanded ? 'expanded' : 'collapsed' }),
            // `[color:…]` rather than `text-(--…)`: tailwind-merge reads the latter as a font size and drops `text-sm`.
            '[color:var(--sidenav-text-muted)] data-[state=open]:bg-(--sidenav-bg-hover) data-[state=open]:shadow-(--sidenav-row-shadow)',
            isExpanded && 'justify-start'
          )}
        >
          <UserCircleIcon
            size={SIDENAV_ICON_SIZE}
            className='shrink-0 text-(--sidenav-text-default)'
            aria-hidden='true'
          />
          {isExpanded && (
            <>
              <span className='min-w-0 flex-1 truncate text-left'>{email}</span>
              <CaretUpDownIcon
                size={SIDENAV_ICON_SIZE}
                className='shrink-0 text-(--sidenav-text-default)'
                aria-hidden='true'
              />
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side='top' align='start' className='w-[220px]'>
        <DropdownMenuItem onSelect={onSignOut}>
          <SignOutIcon size={16} aria-hidden='true' />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
