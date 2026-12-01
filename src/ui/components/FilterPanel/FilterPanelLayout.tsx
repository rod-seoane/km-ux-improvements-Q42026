import React from 'react';

import { cn } from '@@/lib/utils';
import { FilterPanel, type FilterPanelProps } from './FilterPanel';

export interface FilterPanelLayoutProps extends Omit<FilterPanelProps, 'children'> {
  /** Filter controls rendered inside the collapsible rail (e.g. a FilterMenu popover). */
  railContent: React.ReactNode;
  /** Main page content, docked beside the rail and filling the remaining width. */
  children: React.ReactNode;
  /** className for the outer flex wrapper (rail + content). */
  className?: string;
  /** className for the flex-1 main-content wrapper. */
  contentClassName?: string;
  /**
   * Ref onto the main-content wrapper. Callers that capture the data pane —
   * PDF export, measurement — get the real node rather than having to nest a
   * second wrapper inside it just to hold a ref.
   */
  contentRef?: React.Ref<HTMLDivElement>;
  /**
   * Keep the rail in view while the page content scrolls past it. Off by
   * default so no existing caller changes behaviour; see
   * {@link STICKY_FILTER_RAIL}.
   */
  stickyRail?: boolean;
}

/**
 * Classes that pin the rail in view while the page content scrolls past it.
 *
 * `self-start` is the part that is easy to miss. The wrapper is
 * `items-stretch`, so the rail is stretched to the full height of the row and
 * has no room to move within it, and `sticky` then does nothing at all. Sizing the
 * rail to its own content is what gives it somewhere to stick.
 *
 * The height cap plus `overflow-y-auto` is for a rail with more filters than
 * fit: it scrolls within itself rather than growing past the bottom of the
 * viewport, where the last filter would be unreachable.
 *
 * Exported so the two pages that dock a `FilterPanel` through their own flex
 * wrapper — `forecast-capacity-scheduling` and `program-dashboard`, for the
 * reason in the note below — get the same behaviour without restating it.
 */
export const STICKY_FILTER_RAIL = 'self-start sticky top-0 max-h-[calc(100vh-var(--top-bar-height))] overflow-y-auto';

/**
 * Docks the shared `FilterPanel` as a persistent, collapsible side rail beside
 * page content — the same composition `forecast-capacity-scheduling/FilterRail`
 * and `program-dashboard/ProgramDashboardFilterRail` get from their host page's
 * inline `flex items-stretch gap-4` wrapper inside `PageLayout.Content`
 * (PRDENG-3528/3528-follow-up).
 *
 * `PageLayout.LeftPanel` is NOT an equivalent composition and must not be used
 * to dock a `FilterPanel`: `PageLayoutBody` lays its children out on a 12-column
 * CSS grid, sizing `LeftPanel` to a proportional `col-span-2` track, while
 * `FilterPanel`'s expanded state is a fixed 282px. Below the viewport
 * width where a 2/12 track happens to equal 240px, the grid track is narrower
 * than the rail, and — because grid items don't reflow siblings to
 * accommodate an oversized child — the rail visually overlaps page content
 * instead of sitting beside it (the FCS "rail floats over the heading" bug,
 * PRDENG-3529). Flex, not grid, is the only layout that keeps a fixed-width
 * rail and a fluid content column from colliding.
 *
 * Those two views' rail components are pure `FilterPanel` returns because their
 * *page* owns the docking layout. The views converged here own their entire
 * layout internally (no separate page-level rail slot), so this small piece
 * gives them the same rail-plus-content composition without duplicating the
 * flex wrapper four times, and without touching the FCS/ProgramDashboard pages
 * or rail components.
 */
export function FilterPanelLayout({
  railContent,
  children,
  className,
  contentClassName,
  contentRef,
  stickyRail = false,
  ...panelProps
}: FilterPanelLayoutProps) {
  return (
    <div className={cn('flex items-stretch gap-4', className)}>
      <FilterPanel {...panelProps} className={cn(stickyRail && STICKY_FILTER_RAIL)}>
        {railContent}
      </FilterPanel>
      <div ref={contentRef} className={cn('min-w-0 flex-1', contentClassName)}>
        {children}
      </div>
    </div>
  );
}

export default FilterPanelLayout;
