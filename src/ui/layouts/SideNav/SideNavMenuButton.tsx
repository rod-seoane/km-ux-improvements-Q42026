import React from 'react';
import { Link } from 'react-router-dom';
import { CaretRightIcon } from '@phosphor-icons/react';
import { cn } from '@@/lib/utils';
import { SideNavTooltip } from '@@/ui/layouts/SideNav/SideNavTooltip';
import { useSideNavContext } from '@@/ui/layouts/SideNav/SideNavContext';
import type { NavItem } from '@@/ui/layouts/SideNav/types';
import { InternalBadge } from '@@/ui/components/InternalBadge';
import { SIDENAV_ICON_SIZE, sideNavRow } from './row-styles';

type ButtonState = 'default' | 'active' | 'subitemActive';

export interface SideNavMenuButtonProps {
  /** The navigation item to render */
  module: NavItem;
  /** Whether this item is the currently active page */
  isActive: boolean;
  /** Whether a sub-item of this item is active */
  isSubItemActive: boolean;
  /** Click handler for items with sub-items (toggle expand/collapse) */
  onClick: () => void;
}

/**
 * SideNavMenuButton renders a single main-level navigation menu item.
 *
 * Items without sub-items render as links for native browser behavior (cmd+click).
 * Items with sub-items render as buttons to toggle their submenu.
 */
export const SideNavMenuButton: React.FC<SideNavMenuButtonProps> = ({ module, isActive, isSubItemActive, onClick }) => {
  const { isExpanded, selectedModulePath, theme, resolveHref } = useSideNavContext();
  const hasSubItems = !!module.subItems?.length;
  const showInternalBadge = !!module.internal && isExpanded;
  // Screen readers get the status as a description, not as part of the row's name, so the
  // name (and the sub-item group labelled by it) stays the plain module label.
  const internalDescriptionId = `sidenav-item-${module.path}-internal`;
  const isOpen = selectedModulePath === module.path;

  // When collapsed and a sub-item is active, show the active fill since the
  // sub-items themselves aren't visible.
  const state = React.useMemo<ButtonState>(() => {
    if (isActive && !isSubItemActive) return 'active';
    if (isSubItemActive) return isExpanded ? 'subitemActive' : 'active';
    return 'default';
  }, [isActive, isSubItemActive, isExpanded]);

  const sharedProps = {
    className: sideNavRow({
      layout: isExpanded ? 'expanded' : 'collapsed',
      height: showInternalBadge ? 'tall' : 'default',
      state
    }),
    'aria-current': (isActive && !isSubItemActive ? 'page' : undefined) as 'page' | undefined,
    'aria-label': !isExpanded ? module.label : undefined,
    'aria-describedby': showInternalBadge ? internalDescriptionId : undefined,
    id: `sidenav-item-${module.path}`,
    'data-slot': 'sidenav-item'
  };

  const content = (
    <>
      <span className='flex shrink-0 items-center justify-center' data-slot='sidenav-item-icon'>
        {module.icon &&
          React.cloneElement(module.icon, {
            className: cn('size-4.5 transition-colors')
          })}
      </span>

      {isExpanded && (
        <span
          className={cn(
            'flex min-w-0 flex-1 justify-between gap-1',
            showInternalBadge ? 'items-start' : 'items-center'
          )}
          data-slot='sidenav-item-text'
        >
          <span className='flex min-w-0 items-center gap-1'>
            {module.prefix && (
              <>
                <span className='shrink-0 text-(--sidenav-text-muted)'>{module.prefix}</span>
                <CaretRightIcon
                  size={SIDENAV_ICON_SIZE}
                  aria-hidden='true'
                  className='shrink-0 text-(--sidenav-text-muted)'
                />
              </>
            )}
            {showInternalBadge ? (
              <span className='flex min-w-0 flex-col items-start'>
                <span className='max-w-full truncate leading-[18px]'>{module.label}</span>
                <span aria-hidden='true' className='flex'>
                  <InternalBadge />
                </span>
              </span>
            ) : (
              <span className='truncate'>{module.label}</span>
            )}
          </span>
          {hasSubItems && (
            <CaretRightIcon
              size={SIDENAV_ICON_SIZE}
              aria-hidden='true'
              className={cn('shrink-0 transition-transform duration-300', isOpen ? 'rotate-90' : 'rotate-0')}
            />
          )}
        </span>
      )}
    </>
  );

  return (
    <>
      <SideNavTooltip content={module.label} show={!isExpanded} theme={theme}>
        {hasSubItems ? (
          <button
            {...sharedProps}
            onClick={onClick}
            aria-expanded={isOpen}
            aria-controls={`sidenav-subitems-${module.path}`}
          >
            {content}
          </button>
        ) : (
          <Link to={resolveHref(module.path)} {...sharedProps}>
            {content}
          </Link>
        )}
      </SideNavTooltip>
      {showInternalBadge && (
        <span id={internalDescriptionId} hidden>
          Internal only
        </span>
      )}
    </>
  );
};
