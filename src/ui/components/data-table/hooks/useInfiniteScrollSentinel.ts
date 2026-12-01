import { useEffect, useRef, type RefObject } from 'react';

export type UseInfiniteScrollSentinelOptions = {
  /** When false, the observer is not attached. Set false while a fetch is in flight. */
  enabled: boolean;
  /** The scroll container that the sentinel lives inside; passed as IO `root`. */
  rootRef: RefObject<HTMLElement | null>;
  /** The element to observe. Becomes "intersecting" when it scrolls into view. */
  sentinelRef: RefObject<HTMLElement | null>;
  /** Called whenever the sentinel intersects. */
  onTrigger: () => void;
};

/**
 * IntersectionObserver-driven infinite-scroll trigger.
 *
 * Attaches an observer that fires `onTrigger` when the sentinel scrolls into
 * the root container's viewport. `rootMargin` extends the trigger zone 200px
 * below the visible bottom so loading starts before the user reaches the
 * absolute floor — feels smoother than firing right at the edge.
 *
 * `onTrigger` is read via a ref so consumers can pass a fresh function each
 * render (e.g. an inline callback) without re-attaching the observer; the
 * effect's deps are only the booleans/refs that genuinely affect lifecycle.
 *
 * Disable while loading (`enabled: false`) to prevent a still-visible sentinel
 * from firing duplicate requests.
 */
export function useInfiniteScrollSentinel({
  enabled,
  rootRef,
  sentinelRef,
  onTrigger
}: UseInfiniteScrollSentinelOptions): void {
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;
  useEffect(() => {
    if (!enabled) return;
    const sentinel = sentinelRef.current;
    const root = rootRef.current;
    if (!sentinel || !root) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onTriggerRef.current();
      },
      { root, rootMargin: '0px 0px 200px 0px' }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enabled, rootRef, sentinelRef]);
}
