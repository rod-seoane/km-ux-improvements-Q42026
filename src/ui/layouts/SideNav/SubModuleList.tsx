import React from 'react';
import { cn } from '@@/lib/utils';
import { useSideNavContext } from '@@/ui/layouts/SideNav/SideNavContext';
import { SubMenuItem } from '@@/ui/layouts/SideNav/SubMenuItem';
import { isSubItemActive } from '@@/ui/layouts/SideNav/navigation';
import type { NavItem } from '@@/ui/layouts/SideNav/types';

export interface SubItemListProps {
  /** The parent navigation item containing sub-items */
  module: NavItem;
}

/**
 * SubItemList renders a collapsible list of submenu items.
 *
 * This component manages:
 * - Animated expansion/collapse of the submenu
 * - Keyboard navigation (tabindex management based on visibility)
 *
 * The submenu expands when:
 * - Parent menu item is clicked (when sidebar is expanded)
 * - A sub-item becomes active (auto-expand)
 *
 * @example
 * ```tsx
 * <SubItemList
 *   module={parentNavItem}
 * />
 * ```
 */
export const SubModuleList: React.FC<SubItemListProps> = ({ module }) => {
  const { isExpanded, selectedModulePath, activePath } = useSideNavContext();

  if (!module.subItems) return null;

  const isVisible = isExpanded && selectedModulePath === module.path;
  // A badged (internal) last row is 54 px with its arrow near the top, so the trunk has to stop
  // higher than it does for a 33 px row to end at the arrow (PRDENG-3825).
  const lastIsInternal = !!module.subItems.at(-1)?.internal;

  return (
    <div
      role='group'
      aria-labelledby={`sidenav-item-${module.path}`}
      id={`sidenav-subitems-${module.path}`}
      className='relative overflow-hidden'
    >
      {/* Submenu items */}
      {/* The trunk line runs from the first sub-item down to the last one's arrow. */}
      <div
        className={cn(
          'relative flex flex-col gap-2 transition-all',
          'before:absolute before:left-[26px] before:top-0 before:w-px before:bg-(--sidenav-trunk)',
          lastIsInternal ? 'before:bottom-6' : 'before:bottom-1.5',
          isVisible ? 'mt-2 opacity-100 max-h-[500px] duration-[800ms]' : 'opacity-0 max-h-0 duration-300'
        )}
      >
        {module.subItems.map((subItem) => (
          <SubMenuItem
            key={subItem.path}
            subItem={subItem}
            isActive={isSubItemActive(subItem, activePath)}
            isVisible={isVisible}
          />
        ))}
      </div>
    </div>
  );
};
