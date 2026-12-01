import { NavItem, NavSubItem } from '@@/ui/layouts/SideNav/types';

/** Every route a sub-item answers for: its own path plus any siblings it claims. */
const ownedRoutePaths = (subItem: NavSubItem): string[] => [subItem.path, ...(subItem.matchPaths ?? [])];

/** Whether `path` is the current route or one of its ancestors. */
const ownsRoute = (path: string, activePath: string): boolean =>
  activePath === path || activePath.startsWith(`${path}/`);

/**
 * Whether a sub-item owns the current route.
 *
 * Covers the item's own path, anything nested beneath it, and any sibling routes
 * it claims via `matchPaths`. Shared by the highlight logic and the auto-expand
 * effect so the two can't drift apart.
 */
export const isSubItemActive = (subItem: NavSubItem, activePath: string): boolean =>
  ownedRoutePaths(subItem).some((path) => ownsRoute(path, activePath));

/**
 * Path of the top-level nav item that owns the current route, or null.
 *
 * An item owns a route matched by its own path, any of its sub-items, or any
 * sibling route a sub-item claims — including routes nested beneath those, so
 * detail pages like /admin/notifications/new keep their parent highlighted.
 *
 * The longest match wins, which is what keeps nested item paths from both
 * lighting up: on /admin/notifications/new, Notifications beats Admin.
 */
export const resolveActiveItemPath = (items: NavItem[], activePath: string): string | null => {
  let activeItemPath: string | null = null;
  let bestMatchLength = -1;

  for (const item of items) {
    const candidates = [item.path, ...(item.subItems ?? []).flatMap(ownedRoutePaths)];

    for (const candidate of candidates) {
      if (!ownsRoute(candidate, activePath) || candidate.length <= bestMatchLength) continue;

      bestMatchLength = candidate.length;
      activeItemPath = item.path;
    }
  }

  return activeItemPath;
};

/**
 * Transform navigation items to use full paths for SideNav
 * Maps module paths like 'cx-cases' to full paths like '/portal/cx-cases'
 * and sub-items like '/cases' to '/portal/cx-cases/cases'
 */
export const transformNavItemsForSideNav = (items: NavItem[], basePath: string = '/portal'): NavItem[] => {
  return items.map((item) => {
    if (item.path === '/' || item.path === '/portal') return item;
    // All portal modules follow the same pattern: /portal/module-name/subitem
    return {
      ...item,
      path: `${basePath}/${item.path}`,
      subItems: item.subItems?.map((sub) => ({
        ...sub,
        path: `${basePath}/${item.path}${sub.path}`,
        // matchPaths are authored in the same relative form as `path`, so they
        // need the same prefixing rather than passing through untouched.
        ...(sub.matchPaths && {
          matchPaths: sub.matchPaths.map((matchPath) => `${basePath}/${item.path}${matchPath}`)
        })
      }))
    };
  });
};
