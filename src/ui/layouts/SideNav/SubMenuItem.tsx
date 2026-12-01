import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowElbowDownRightIcon } from '@phosphor-icons/react';
import { SideNavTooltip } from '@@/ui/layouts/SideNav/SideNavTooltip';
import { useSideNavContext } from '@@/ui/layouts/SideNav/SideNavContext';
import type { NavSubItem } from '@@/ui/layouts/SideNav/types';
import { InternalBadge } from '@@/ui/components/InternalBadge';
import { cn } from '@@/lib/utils';
import { sideNavRow } from './row-styles';

export interface SubMenuItemProps {
  /** The submenu navigation item to render */
  subItem: NavSubItem;
  /** Whether this submenu item is the currently active page */
  isActive: boolean;
  /** Whether this item is visible (parent menu is expanded and open) */
  isVisible: boolean;
}

/**
 * SubMenuItem renders a single submenu navigation item as a link.
 *
 * Uses a real anchor element so users can cmd+click to open in a new tab.
 * The leading elbow glyph plus the trunk line drawn by SubModuleList form the
 * tree (Figma mock 6742:105185 › Sidebar › Module Menu Group).
 */
export const SubMenuItem: React.FC<SubMenuItemProps> = ({ subItem, isActive, isVisible }) => {
  const { isExpanded, theme, resolveHref } = useSideNavContext();
  const showInternalBadge = !!subItem.internal && isExpanded;
  // Status goes to screen readers as a description, keeping the link's name the plain label.
  const internalDescriptionId = `sidenav-subitem-${subItem.path}-internal`;

  return (
    <>
      <SideNavTooltip content={subItem.label} show={!isExpanded} theme={theme}>
        <Link
          to={resolveHref(subItem.path)}
          className={sideNavRow({
            layout: 'nested',
            height: showInternalBadge ? 'tall' : 'default',
            state: isActive ? 'active' : 'default'
          })}
          tabIndex={isVisible ? 0 : -1}
          aria-current={isActive ? 'page' : undefined}
          aria-describedby={showInternalBadge ? internalDescriptionId : undefined}
          data-slot='sidenav-subitem'
        >
          <ArrowElbowDownRightIcon
            size={11}
            className={cn('shrink-0', showInternalBadge && 'mt-1')}
            aria-hidden='true'
          />
          {showInternalBadge ? (
            <span className='flex min-w-0 flex-col items-start'>
              <span className='max-w-full truncate leading-[18px]'>{subItem.label}</span>
              <span aria-hidden='true' className='flex'>
                <InternalBadge />
              </span>
            </span>
          ) : (
            <span className='truncate'>{subItem.label}</span>
          )}
        </Link>
      </SideNavTooltip>
      {showInternalBadge && (
        <span id={internalDescriptionId} hidden>
          Internal only
        </span>
      )}
    </>
  );
};
