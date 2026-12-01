import { useCallback, useState } from 'react';

/**
 * Persists arbitrary table state (sorting, filters, visibility, etc.) to
 * localStorage under the given key. Hydrates from storage on mount when a value
 * is present; falls through silently if storage is unavailable.
 */
export function useTableStatePersistence<T>(key: string, initial: T): [T, (next: T) => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  const update = useCallback(
    (next: T) => {
      setState(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // localStorage full or unavailable — fall through silently; in-memory state still updates.
      }
    },
    [key]
  );

  return [state, update];
}
