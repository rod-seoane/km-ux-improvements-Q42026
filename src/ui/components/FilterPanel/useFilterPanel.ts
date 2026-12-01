import { useCallback, useState } from 'react';

export interface UseFilterPanelResult {
  isOpen: boolean;
  toggle: () => void;
  setOpen: (open: boolean) => void;
}

/**
 * Manages collapsible filter panel open/closed state, optionally persisted to
 * localStorage so the choice survives refresh and navigation.
 *
 * Pass a `storageKey` to persist; omit it for in-memory-only state.
 */
export function useFilterPanel(storageKey?: string, defaultOpen = true): UseFilterPanelResult {
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    if (!storageKey || typeof window === 'undefined') return defaultOpen;
    const stored = window.localStorage.getItem(storageKey);
    return stored !== null ? stored === 'true' : defaultOpen;
  });

  const persist = useCallback(
    (next: boolean) => {
      if (storageKey && typeof window !== 'undefined') {
        window.localStorage.setItem(storageKey, String(next));
      }
    },
    [storageKey]
  );

  const setOpen = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      persist(open);
    },
    [persist]
  );

  const toggle = useCallback(() => {
    setIsOpen((prev) => {
      const next = !prev;
      persist(next);
      return next;
    });
  }, [persist]);

  return { isOpen, toggle, setOpen };
}

export default useFilterPanel;
