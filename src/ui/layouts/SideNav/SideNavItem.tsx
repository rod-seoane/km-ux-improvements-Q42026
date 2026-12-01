import React from 'react';
import type { NavItem } from '@@/ui/layouts/SideNav/types';
import { useSideNavContext } from '@@/ui/layouts/SideNav/SideNavContext';
import { SideNavMenuButton } from '@@/ui/layouts/SideNav/SideNavMenuButton';
import { SubModuleList } from '@@/ui/layouts/SideNav/SubModuleList';
import { isSubItemActive as subItemOwnsRoute } from '@@/ui/layouts/SideNav/navigation';

export interface SideNavItemProps {
  /** Navigation item to render (can be simple or have submodules) */
  module: NavItem;
}

/**
 * SideNavItem is the main orchestrator for rendering a navigation item.
 *
 * It handles:
 * - Determining active state (item or its children)
 * - Click behavior (navigate or toggle submenu)
 * - Auto-expanding sidebar when clicking collapsed item with submodules
 * - Rendering both the menu button and optional submenu list
 *
 * All shared state (theme, expanded, navigation) comes from SideNavContext.
 *
 * @example
 * ```tsx
 * // Simple item without sub-items
 * <SideNavItem module={{
 *   icon: <Home />,
 *   label: 'Dashboard',
 *   path: '/dashboard'
 * }} />
 *
 * // Item with sub-items
 * <SideNavItem module={{
 *   icon: <Settings />,
 *   label: 'Settings',
 *   path: '/settings',
 *   subItems: [
 *     { label: 'Profile', path: '/settings/profile' },
 *     { label: 'Security', path: '/settings/security' }
 *   ]
 * }} />
 * ```
 */
export const SideNavItem: React.FC<SideNavItemProps> = ({ module }) => {
  const {
    isExpanded,
    setIsExpanded,
    activePath,
    activeItemPath,
    selectedModulePath,
    setSelectedModulePath,
    onNavigate,
    isDesktop
  } = useSideNavContext();

  const hasSubItems = !!module.subItems?.length;

  // Check if any sub-item (or it's child routes) is currently active
  const isSubItemActive = React.useMemo(() => {
    if (!module.subItems?.length) return false;
    return module.subItems.some((subItem) => subItemOwnsRoute(subItem, activePath));
  }, [module.subItems, activePath]);

  // Check if this item itself is active (but not via a sub-item). `activeItemPath`
  // already accounts for nested routes, so detail pages such as
  // /admin/notifications/new keep the Notifications row highlighted.
  const isActive = React.useMemo(
    () => activeItemPath === module.path && !isSubItemActive,
    [activeItemPath, module.path, isSubItemActive]
  );

  // Handle click for items with sub-items: on desktop, opening a module also lands on
  // its first page (bug bash 2026-09-21 #3); in drawer mode the sidebar auto-closes on
  // navigation, so the row stays a toggle. An open module collapses without navigating.
  // Simple items are rendered as links and don't need this handler.
  const handleClick = () => {
    const firstPagePath = module.subItems?.[0]?.path;
    const landOnFirstPage = () => {
      if (isDesktop && firstPagePath && !isSubItemActive) onNavigate(firstPagePath);
    };

    // Collapsed items with sub-items expand the sidebar first
    if (!isExpanded) {
      setIsExpanded(true);
      setSelectedModulePath(module.path);
      landOnFirstPage();
      return;
    }

    // Expanded items with sub-items toggle their submenu
    const isOpen = selectedModulePath === module.path;
    setSelectedModulePath(isOpen ? null : module.path);
    if (!isOpen) landOnFirstPage();
  };

  return (
    <div className='relative'>
      <SideNavMenuButton module={module} isActive={isActive} isSubItemActive={isSubItemActive} onClick={handleClick} />

      {hasSubItems && <SubModuleList module={module} />}
    </div>
  );
};
