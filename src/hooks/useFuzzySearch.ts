import { useMemo } from 'react';
import Fuse, { type IFuseOptions } from 'fuse.js';

const DEFAULT_OPTIONS: IFuseOptions<unknown> = {
  threshold: 0.4,
  ignoreLocation: true
};

/**
 * Fuzzy search over a list of items using Fuse.js.
 *
 * Returns the full list when the query is empty, and filtered results otherwise.
 * The Fuse index is memoised and only rebuilt when items or keys change.
 */
export function useFuzzySearch<T>(items: T[], query: string, options: IFuseOptions<T>): T[] {
  const fuse = useMemo(() => new Fuse(items, { ...DEFAULT_OPTIONS, ...options }), [items, options]);

  return useMemo(() => {
    if (!query.trim()) return items;
    return fuse.search(query).map((result) => result.item);
  }, [fuse, query, items]);
}
