import React from 'react';
import { cn } from '@@/lib/utils';
import { Button } from '@@/ui/primitives/button';
import type { NavItem, SideNavTheme } from './types';
import { SideNavItem } from './SideNavItem';
import { SideNavBrand, type SideNavBrandProps } from './SideNavBrand';
import { SideNavProvider } from './SideNavContext';
import { SidebarSimpleIcon } from '@phosphor-icons/react';
import { useOverflowFade } from './hooks/useOverflowFade';
import { isSubItemActive, resolveActiveItemPath } from './navigation';

export interface SideNavProps {
  isExpanded: boolean;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  isDesktop: boolean;
  activePath: string;
  items: NavItem[];
  onNavigate: (path: string) => void;
  /** Resolves a nav item path to the actual href for link elements (e.g. adding query params). Defaults to identity. */
  resolveHref?: (path: string) => string;
  /** Product wordmark shown above the menu while expanded. */
  brand?: SideNavBrandProps;
  /** Pinned below the menu — typically a `SideNavAccount` row. */
  footer?: React.ReactNode;
  theme?: SideNavTheme;
  bottomItems?: NavItem[];
}

export default function SideNav({
  isExpanded,
  setIsExpanded,
  isDesktop,
  activePath,
  items,
  onNavigate,
  resolveHref,
  brand,
  footer,
  theme = 'cxportal',
  bottomItems = []
}: SideNavProps) {
  const [selectedModulePath, setSelectedModulePath] = React.useState<string | null>(null);
  const prevActivePathRef = React.useRef<string>('');
  const { scrollRef, canScrollUp, canScrollDown } = useOverflowFade();

  // Measure toggle button and footer to position fade overlays
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const footerRef = React.useRef<HTMLDivElement>(null);
  const bottomItemsRef = React.useRef<HTMLDivElement>(null);
  const [toggleBottom, setToggleBottom] = React.useState(0);
  const [footerBottom, setFooterBottom] = React.useState(0);

  React.useEffect(() => {
    const measure = () => {
      if (toggleRef.current) {
        setToggleBottom(toggleRef.current.offsetTop + toggleRef.current.offsetHeight);
      }
      const footerHeight = (footerRef.current?.offsetHeight ?? 0) + (bottomItemsRef.current?.offsetHeight ?? 0);
      setFooterBottom(footerHeight);
    };

    measure();
    const observer = new ResizeObserver(measure);
    if (toggleRef.current) observer.observe(toggleRef.current);
    if (footerRef.current) observer.observe(footerRef.current);
    if (bottomItemsRef.current) observer.observe(bottomItemsRef.current);

    return () => observer.disconnect();
  }, []);

  // Resolved once here rather than per item, so every row is judged against the
  // same winner and only the most specific match highlights.
  const activeItemPath = React.useMemo(
    () => resolveActiveItemPath([...items, ...bottomItems], activePath),
    [items, bottomItems, activePath]
  );

  // Handle navigation-based sidebar behavior (auto-expand on desktop, auto-collapse on mobile)
  React.useEffect(() => {
    if (prevActivePathRef.current === activePath) {
      return;
    }
    prevActivePathRef.current = activePath;

    // Check if we navigated to a sub-item page
    const allItems = [...items, ...bottomItems];

    for (const item of allItems) {
      if (item.subItems?.some((subItem) => isSubItemActive(subItem, activePath))) {
        setSelectedModulePath(item.path);

        // Desktop (sidebar mode): Auto-expand if currently collapsed
        if (!isExpanded && isDesktop) {
          setIsExpanded(true);
        }
        break;
      }
    }

    // Small screen (drawer mode): Auto-collapse after ANY navigation if currently expanded
    // This gives the user space to work after selecting something from the drawer
    if (!isDesktop && isExpanded) {
      setIsExpanded(false);
    }
  }, [activePath, items, bottomItems, isDesktop, isExpanded, setIsExpanded]);

  return (
    <SideNavProvider
      value={{
        isExpanded,
        setIsExpanded,
        activePath,
        activeItemPath,
        selectedModulePath,
        setSelectedModulePath,
        onNavigate,
        resolveHref,
        theme,
        isDesktop
      }}
    >
      <nav
        role='navigation'
        aria-label='Main navigation'
        id='sidenav-items'
        data-theme={theme}
        className={cn(
          'h-full bg-(--sidenav-bg) transition-all duration-300',
          isExpanded ? 'w-(--sidenav-expanded-width)' : 'w-(--sidenav-collapsed-width)'
        )}
      >
        <div className={cn('relative h-full flex flex-col justify-between z-20')}>
          {/* Header: wordmark on the left, collapse toggle in a 48px square on the right
              (Figma mock 6742:105185 › Sidebar › Header). */}
          <div className={cn('flex h-13 items-start', isExpanded && brand ? 'justify-between' : 'justify-center')}>
            {isExpanded && brand && <SideNavBrand {...brand} />}
            <Button
              ref={toggleRef}
              type='button'
              variant={null}
              size={null}
              onClick={() => setIsExpanded(!isExpanded)}
              className={cn(
                'group mt-0.5 flex size-12 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer',
                'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2'
              )}
              aria-label='Toggle navigation menu'
              aria-expanded={isExpanded}
              aria-controls='sidenav-items'
            >
              <SidebarSimpleIcon
                size={16}
                aria-hidden='true'
                className='transition-colors text-(--sidenav-toggle-icon) group-hover:text-(--sidenav-primary-color)'
              />
            </Button>
          </div>
          {/* Top fade — positioned below the toggle button */}
          <div
            className={cn(
              'pointer-events-none absolute inset-x-0 z-10 h-24 bg-gradient-to-b from-(--sidenav-bg) from-40% to-transparent transition-opacity duration-200',
              canScrollUp ? 'opacity-100' : 'opacity-0'
            )}
            style={{ top: toggleBottom }}
          />
          <div className='flex-1 min-h-0 mt-9'>
            <div ref={scrollRef} className='flex h-full flex-col gap-2 overflow-y-auto pb-2 scrollbar-hide'>
              {items.map((item) => (
                <SideNavItem key={item.path} module={item} />
              ))}
            </div>
          </div>
          {/* Bottom fade — positioned above the footer area */}
          <div
            className={cn(
              'pointer-events-none absolute inset-x-0 z-10 h-24 bg-gradient-to-t from-(--sidenav-bg) from-40% to-transparent transition-opacity duration-200',
              canScrollDown ? 'opacity-100' : 'opacity-0'
            )}
            style={{ bottom: footerBottom }}
          />
          {bottomItems.length > 0 && (
            <div
              ref={bottomItemsRef}
              className='mt-4 flex flex-col gap-2 border-t border-(--sidenav-divider) pt-4 transition-all duration-300 ease-in-out'
            >
              {bottomItems.map((item) => (
                <SideNavItem key={item.path} module={item} />
              ))}
            </div>
          )}
          {footer && (
            <div ref={footerRef} className='pb-4 pt-4'>
              {footer}
            </div>
          )}
        </div>
      </nav>
    </SideNavProvider>
  );
}
