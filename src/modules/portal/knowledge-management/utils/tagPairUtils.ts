/** A single (key, value) tag pair. Article tags are stored as Record<string, string>; this is the unfolded shape. */
export interface TagPair {
  key: string;
  value: string;
}

/** Stable id derived from (key, value). Used as React keys and for dedupe via Set/Map. */
export const tagPairId = (t: TagPair): string => `${t.key}|${t.value}`;

/** Convert Record<string, string> to TagPair[], dropping empty key/value entries. */
export const recordToTagPairs = (record: Record<string, string> | undefined): TagPair[] => {
  if (!record) return [];
  const out: TagPair[] = [];
  for (const [key, value] of Object.entries(record)) {
    if (key && value) out.push({ key, value });
  }
  return out;
};

/** Convert Record<string, string> to a Set of tag-pair ids, dropping empty entries. */
export const recordToTagPairIds = (record: Record<string, string> | undefined): Set<string> => {
  const out = new Set<string>();
  if (!record) return out;
  for (const [key, value] of Object.entries(record)) {
    if (key && value) out.add(tagPairId({ key, value }));
  }
  return out;
};

/** Sort by key, then by value. Returns a new array. */
export const sortTagPairs = (tags: TagPair[]): TagPair[] =>
  [...tags].sort((a, b) => {
    const k = a.key.localeCompare(b.key);
    if (k !== 0) return k;
    return a.value.localeCompare(b.value);
  });

/** Combine multiple lists, dedupe by id (later sources win on collision), sort by key/value. */
export const mergeAndSortTagPairs = (...lists: (TagPair[] | undefined)[]): TagPair[] => {
  const seen = new Map<string, TagPair>();
  for (const list of lists) {
    if (!list) continue;
    for (const t of list) seen.set(tagPairId(t), t);
  }
  return sortTagPairs([...seen.values()]);
};

/** Substring filter on `${key}: ${value}`. Empty/whitespace search returns the input list. */
export const filterTagPairs = (rows: TagPair[], search: string): TagPair[] => {
  const q = search.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((t) => `${t.key}: ${t.value}`.toLowerCase().includes(q));
};

/** Map of tag-pair id → key, for O(1) lookups in same-key mutual-exclusion logic. */
export const buildTagKeyIndex = (tags: TagPair[]): Map<string, string> => {
  const m = new Map<string, string>();
  for (const t of tags) m.set(tagPairId(t), t.key);
  return m;
};

/** Toggle membership of `id` in the set; if adding, also drop any other id that shares its key.
 *  Article tags are Record<string, string> — one value per key — so two values for the same key
 *  must never co-exist in the checked set. */
export const toggleWithKeyMutex = (current: Set<string>, idToKey: Map<string, string>, id: string): Set<string> => {
  const next = new Set(current);
  if (next.has(id)) {
    next.delete(id);
    return next;
  }
  const key = idToKey.get(id);
  if (key) {
    for (const otherId of next) {
      if (idToKey.get(otherId) === key) next.delete(otherId);
    }
  }
  next.add(id);
  return next;
};

export interface TagDiff {
  add: TagPair[];
  remove: TagPair[];
}

/** Compute (add, remove) lists from the diff between current and initial checked-id sets. */
export const computeTagDiff = (checked: Set<string>, initial: Set<string>, allTags: TagPair[]): TagDiff => {
  const idToTag = new Map<string, TagPair>();
  for (const t of allTags) idToTag.set(tagPairId(t), t);

  const add: TagPair[] = [];
  const remove: TagPair[] = [];
  for (const id of checked) {
    if (!initial.has(id)) {
      const t = idToTag.get(id);
      if (t) add.push(t);
    }
  }
  for (const id of initial) {
    if (!checked.has(id)) {
      const t = idToTag.get(id);
      if (t) remove.push(t);
    }
  }
  return { add, remove };
};

/** Convert a TagPair[] to a Record<string, string> (last write wins on duplicate keys). */
export const tagPairsToRecord = (tags: TagPair[]): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const t of tags) out[t.key] = t.value;
  return out;
};
