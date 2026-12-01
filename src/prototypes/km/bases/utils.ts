import type { KnowledgeBase, PrototypeState } from '@@/prototypes/km/model';

export function baseInventory(data: PrototypeState, base: KnowledgeBase) {
  const articles = data.articles.filter((article) => article.kbId === base.id);
  return {
    count: articles.length,
    bytes: articles.reduce((sum, article) => sum + article.size, 0),
    updated:
      articles
        .map((article) => article.updated)
        .sort()
        .at(-1) ?? base.created
  };
}

export function baseStatus(data: PrototypeState, base: KnowledgeBase) {
  return (
    data.activity.find((job) => job.kbId === base.id && job.kind === 'Synchronization')?.status ??
    (base.lastSync ? 'No recorded attempt' : 'Never synced')
  );
}
