import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { cn } from '@@/lib/utils';

interface BreadcrumbSlotContextValue {
  /** The slot element once the Site header has mounted; null until then. */
  element: HTMLElement | null;
  setElement: (element: HTMLElement | null) => void;
}

/** Null when no provider is above — i.e. no Site header exists and breadcrumbs render inline. */
const BreadcrumbSlotContext = createContext<BreadcrumbSlotContextValue | null>(null);

/**
 * Connects the Site header's breadcrumb slot to the page header that fills it.
 *
 * Sits above both TopBar and the page content (see MainLayout). The slot element lives in state
 * (via a callback ref) rather than being looked up by id, because TopBar and pages are lazy-loaded
 * and can mount in either order; consumers re-render when the slot appears or disappears.
 */
function BreadcrumbSlotProvider({ children }: { children: ReactNode }) {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const value = useMemo(() => ({ element, setElement }), [element]);
  return <BreadcrumbSlotContext.Provider value={value}>{children}</BreadcrumbSlotContext.Provider>;
}

/**
 * Left side of the Site header, vertically centred with the action buttons.
 *
 * Always rendered (empty when the page has no breadcrumbs) so it keeps `flex-1` and pushes the
 * right-hand group to the edge. `min-w-0` lets long trails truncate instead of colliding with it.
 */
function BreadcrumbSlot({ className }: { className?: string }) {
  const context = useContext(BreadcrumbSlotContext);
  return (
    <div
      ref={context?.setElement}
      data-slot='breadcrumb-slot'
      className={cn('flex min-w-0 flex-1 items-center', className)}
    />
  );
}

/**
 * State of the Site header's breadcrumb slot for a page header.
 *
 * `hasSlot` is true when a provider exists, meaning a Site header is (or is about to be) rendered;
 * `element` is the slot node once it has mounted.
 */
function useBreadcrumbSlot() {
  const context = useContext(BreadcrumbSlotContext);
  return { hasSlot: context !== null, element: context?.element ?? null };
}

export { BreadcrumbSlot, BreadcrumbSlotProvider, useBreadcrumbSlot };
