export interface KnowledgeBase {
  id: string;
  name: string;
  description: string;
  type: 'External' | 'Managed';
  lastSync?: string;
  tags: Record<string, string>;
  articleLimit: number;
  storageLimit: number;
  created: string;
  reviewCadence?: 'quarterly' | 'bimonthly' | 'annual';
  reviewOwner?: string;
  reviewHistory?: { periodKey: string; date: string; actor: string }[];
}
export interface Version {
  format?: Article['format'];
  size?: number;
  fileName?: string;
  samplePdf?: boolean;
  author?: string;
  change?: string;
  revision: number;
  content: string;
  date: string;
}
export interface Article {
  fileName?: string;
  samplePdf?: boolean;
  id: string;
  kbId: string;
  name: string;
  format: 'TXT' | 'HTML' | 'PDF' | 'DOCX';
  content: string;
  tags: Record<string, string>;
  size: number;
  author: string;
  created: string;
  syncState: string;
  flow: string;
  updated: string;
  versions: Version[];
  summary?: { text: string; revision: number; date: string };
}
export interface Activity {
  description?: string;
  criticality?: 'NORMAL' | 'URGENT';
  id: string;
  kbId: string;
  articleId?: string;
  name: string;
  kind: 'Change request' | 'Synchronization';
  status: 'Awaiting approval' | 'Scheduled' | 'Applied' | 'Rejected' | 'Succeeded' | 'Partial failure';
  date: string;
  actor: string;
  success?: number;
  failures?: string[];
  proposed?: Article;
  deletion?: boolean;
  deleteBase?: boolean;
  proposedBase?: KnowledgeBase;
  scheduledFor?: string;
}
export interface PrototypeState {
  articles: Article[];
  bases: KnowledgeBase[];
  activity: Activity[];
}
export const now = () => new Date().toISOString();
export const id = () => crypto.randomUUID();
export const timestamp = (value?: string) =>
  value ? new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never';
export const revision = (article: Article) => article.versions.length;
export function seed(): PrototypeState {
  const bases: KnowledgeBase[] = [
    {
      id: 'support',
      name: 'Account Access & Security',
      description: 'Help customers sign in, protect their account and recover access.',
      type: 'External',
      tags: { Audience: 'Customer', Owner: 'Support Operations' },
      articleLimit: 5000,
      storageLimit: 5368709120,
      created: '2026-06-02T09:15:00Z',
      lastSync: '2026-11-17T10:15:00Z'
    },
    {
      id: 'billing',
      name: 'Billing & Payments',
      description: 'Billing questions, payments, refunds and account balances.',
      type: 'External',
      tags: { Audience: 'Customer', Owner: 'Support Operations' },
      articleLimit: 5000,
      storageLimit: 5368709120,
      created: '2026-06-02T09:15:00Z',
      lastSync: '2026-11-16T14:00:00Z'
    },
    {
      id: 'escalation',
      name: 'Escalation Procedures',
      description: 'Guidance for specialist support and urgent cases.',
      type: 'External',
      tags: { Audience: 'Customer', Owner: 'Support Operations' },
      articleLimit: 5000,
      storageLimit: 5368709120,
      created: '2026-06-02T09:15:00Z',
      lastSync: '2026-11-15T09:30:00Z'
    },
    {
      id: 'product',
      name: 'Product Knowledge',
      description: 'Product documentation managed outside CxPortal.',
      type: 'Managed',
      tags: { Audience: 'Internal', Owner: 'Product' },
      articleLimit: 5000,
      storageLimit: 5368709120,
      created: '2026-06-02T09:15:00Z'
    }
  ];
  const specs = [
    [
      'reset',
      'support',
      'Reset a forgotten password',
      'TXT',
      'To reset your password, select Forgot password on the sign-in page. Enter the email address associated with your account. Follow the link in the email within 30 minutes. If the link expires, request a new one.',
      'Account access',
      'Customer support'
    ],
    [
      'mfa',
      'support',
      'Set up two-step verification',
      'HTML',
      '<h2>Protect your account</h2><p>Open Account settings and select Security.</p><ol><li>Select Two-step verification.</li><li>Scan the QR code with your authenticator.</li><li>Store your recovery codes securely.</li></ol>',
      'Security',
      'Customer support'
    ],
    [
      'locked',
      'support',
      'Unlock a customer account',
      'TXT',
      'Verify the customer identity before unlocking the account. Accounts unlock automatically after 15 minutes. If access is urgent, escalate to the account security team.',
      'Account access',
      'Customer support'
    ],
    [
      'refund',
      'billing',
      'Refund eligibility and timelines',
      'TXT',
      'Customers can request a refund within 30 days of purchase. Approved refunds return to the original payment method within 5–10 business days. Ask for the order number before submitting a request.',
      'Refunds',
      'Billing support'
    ],
    [
      'invoice',
      'billing',
      'Download an invoice',
      'HTML',
      '<h2>Find your invoice</h2><p>Open Billing and select Payment history. Choose a payment and select Download invoice.</p>',
      'Billing',
      'Billing support'
    ],
    [
      'payment',
      'billing',
      'Update a payment method',
      'TXT',
      'Open Billing settings, select Payment methods and add a card. Set it as the default method for future payments. Existing outstanding invoices may need a separate payment.',
      'Billing',
      'Billing support'
    ],
    [
      'urgent',
      'escalation',
      'Urgent incident escalation',
      'TXT',
      'For a service outage affecting multiple customers, open an incident with the on-call team. Include the impact, affected service and first observed time. Keep the customer informed every 30 minutes.',
      'Escalation',
      'Urgent assistance'
    ],
    [
      'handoff',
      'escalation',
      'Specialist handoff checklist',
      'TXT',
      'Before transferring, capture the customer issue, steps already tried and relevant case number. Explain why the specialist is needed and confirm the next expected update.',
      'Escalation',
      'Urgent assistance'
    ],
    [
      'guide',
      'product',
      'Product reference guide',
      'PDF',
      'This sample represents an externally managed PDF. Upload a PDF to try the actual browser preview.',
      'Product',
      ''
    ]
  ];
  const articles = specs.map(([articleId, kbId, name, format, content, tag, flow]) => ({
    id: articleId,
    kbId,
    name,
    format: format as Article['format'],
    content,
    tags: {
      Topic: tag,
      Audience: kbId === 'product' ? 'Internal' : 'Customer',
      Status: 'Active',
      Priority: kbId === 'escalation' ? 'High' : 'Medium'
    },
    size: new Blob([content]).size,
    author: 'Alex Morgan',
    created: '2026-11-10T09:00:00Z',
    syncState: kbId === 'product' ? 'Never synced' : 'Synced',
    flow,
    updated: '2026-11-17T09:00:00Z',
    versions: [
      { revision: 1, content: content.replace('30 minutes', '15 minutes'), date: '2026-11-10T09:00:00Z' },
      { revision: 2, content, date: '2026-11-17T09:00:00Z' }
    ]
  }));
  return {
    bases,
    articles,
    activity: [
      {
        id: 'request-1',
        kbId: 'billing',
        articleId: 'refund',
        name: 'Update refund eligibility and timelines',
        kind: 'Change request',
        status: 'Awaiting approval',
        date: '2026-11-17T15:30:00Z',
        actor: 'Alex Morgan',
        proposed: { ...articles[3], content: articles[3].content.replace('30 days', '45 days') }
      },
      {
        id: 'scheduled-1',
        kbId: 'escalation',
        articleId: 'urgent',
        name: 'Scheduled article update · Urgent incident escalation',
        kind: 'Change request',
        status: 'Scheduled',
        scheduledFor: '2026-11-20T09:00:00Z',
        date: '2026-11-17T09:00:00Z',
        actor: 'Dana Whitfield'
      },
      {
        id: 'sync-1',
        kbId: 'escalation',
        name: 'Sync articles · Escalation Procedures',
        kind: 'Synchronization',
        status: 'Partial failure',
        date: '2026-11-17T13:20:00Z',
        actor: 'Dana Whitfield',
        success: 1,
        failures: ['Specialist handoff checklist: connection timed out. Please retry the knowledge base sync.']
      },
      {
        id: 'sync-2',
        kbId: 'support',
        name: 'Sync articles · Account Access & Security',
        kind: 'Synchronization',
        status: 'Succeeded',
        date: '2026-11-17T10:15:00Z',
        actor: 'Alex Morgan',
        success: 3
      }
    ]
  };
}
/** Local scenario changes only. Sync records reconciliation results without changing article revisions. */
export function synchronize(state: PrototypeState, kbId: string, fail: boolean): PrototypeState {
  const base = state.bases.find((b) => b.id === kbId);
  if (!base) return state;
  const articles = state.articles.filter((a) => a.kbId === kbId);
  const date = now();
  return {
    ...state,
    bases: state.bases.map((b) => (b.id === kbId && !fail ? { ...b, lastSync: date } : b)),
    activity: [
      {
        id: id(),
        kbId,
        name: `Sync articles · ${base.name}`,
        kind: 'Synchronization',
        status: fail ? 'Partial failure' : 'Succeeded',
        date,
        actor: 'You',
        success: fail ? Math.max(0, articles.length - 1) : articles.length,
        failures: fail
          ? [`${articles[0]?.name ?? base.name}: simulated connection failure. Retry synchronization.`]
          : []
      },
      ...state.activity
    ]
  };
}
export function saveArticle(state: PrototypeState, article: Article, approval: boolean): PrototypeState {
  if (approval)
    return {
      ...state,
      activity: [
        {
          id: id(),
          kbId: article.kbId,
          articleId: article.id,
          name: `Update ${article.name}`,
          kind: 'Change request',
          status: 'Awaiting approval',
          date: now(),
          actor: 'You',
          proposed: article
        },
        ...state.activity
      ]
    };
  const previous = state.articles.find((a) => a.id === article.id);
  const storedSize =
    article.format === 'TXT' || article.format === 'HTML' ? new Blob([article.content]).size : article.size;
  const updated = {
    ...article,
    syncState: 'Not confirmed',
    size: storedSize,
    updated: now(),
    versions: [
      ...(previous?.versions ?? []).map((version) => ({ ...version, format: version.format ?? previous?.format })),
      {
        revision: (previous?.versions.length ?? 0) + 1,
        content: article.content,
        date: now(),
        format: article.format,
        size: storedSize,
        fileName: article.fileName,
        samplePdf: article.samplePdf,
        author: 'You',
        change: previous ? 'Updated' : 'Uploaded'
      }
    ]
  };
  return {
    ...state,
    articles: previous ? state.articles.map((a) => (a.id === article.id ? updated : a)) : [updated, ...state.articles]
  };
}
export function resolveRequest(state: PrototypeState, requestId: string, approve: boolean): PrototypeState {
  const request = state.activity.find((a) => a.id === requestId);
  if (!request || request.status !== 'Awaiting approval') return state;
  if (approve && request.scheduledFor && Date.parse(request.scheduledFor) > Date.now())
    return {
      ...state,
      activity: state.activity.map((item) => (item.id === requestId ? { ...item, status: 'Scheduled' } : item))
    };
  let next = approve && request.proposed ? saveArticle(state, request.proposed, false) : state;
  if (approve && request.deletion && request.articleId)
    next = { ...next, articles: next.articles.filter((a) => a.id !== request.articleId) };
  if (approve && request.proposedBase)
    next = {
      ...next,
      bases: next.bases.some((b) => b.id === request.kbId)
        ? next.bases.map((b) => (b.id === request.kbId ? request.proposedBase! : b))
        : [...next.bases, request.proposedBase]
    };
  if (approve && request.deleteBase && !next.articles.some((a) => a.kbId === request.kbId))
    next = { ...next, bases: next.bases.filter((b) => b.id !== request.kbId) };
  return {
    ...next,
    activity: next.activity.map((a) => (a.id === requestId ? { ...a, status: approve ? 'Applied' : 'Rejected' } : a))
  };
}

/** Organization-level KB reconciliation is a different operation from synchronizing a KB's articles. */
export function synchronizeBases(state: PrototypeState, fail: boolean): PrototypeState {
  return {
    ...state,
    activity: [
      {
        id: id(),
        kbId: 'organization',
        name: 'Sync knowledge bases · Organization',
        kind: 'Synchronization',
        status: fail ? 'Partial failure' : 'Succeeded',
        date: now(),
        actor: 'You',
        success: fail ? Math.max(0, state.bases.length - 1) : state.bases.length,
        failures: fail ? [`${state.bases[0]?.name ?? 'Knowledge base'}: simulated reconciliation failure.`] : []
      },
      ...state.activity
    ]
  };
}

export const tagLabel = (key: string, value: string) => `${key}: ${value}`;
export const formatBytes = (bytes: number) =>
  bytes >= 1073741824
    ? `${(bytes / 1073741824).toFixed(0)} GB`
    : bytes >= 1048576
      ? `${(bytes / 1048576).toFixed(2)} MB`
      : `${(bytes / 1024).toFixed(1)} KB`;
export const pendingRequests = (state: PrototypeState, kbId?: string) =>
  state.activity.filter(
    (a) =>
      a.kind === 'Change request' && ['Awaiting approval', 'Scheduled'].includes(a.status) && (!kbId || a.kbId === kbId)
  );
export function uniqueArticleName(name: string, names: Set<string>) {
  if (!names.has(name)) return name;
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const suffix = dot > 0 ? name.slice(dot) : '';
  let counter = 2;
  while (names.has(`${base} (${counter})${suffix}`)) counter++;
  return `${base} (${counter})${suffix}`;
}
export function submitArticle(
  state: PrototypeState,
  article: Article,
  mode: 'Immediate' | 'Approval' | 'Scheduled'
): PrototypeState {
  const next = saveArticle(state, article, mode !== 'Immediate');
  if (mode === 'Scheduled')
    return {
      ...next,
      activity: next.activity.map((a, index) =>
        index === 0 ? { ...a, status: 'Scheduled', scheduledFor: new Date(Date.now() + 86400000).toISOString() } : a
      )
    };
  if (mode === 'Approval') return next;
  return {
    ...next,
    activity: [
      {
        id: id(),
        kbId: article.kbId,
        articleId: article.id,
        name: `${state.articles.some((a) => a.id === article.id) ? 'Update' : 'Create'} article · ${article.name}`,
        kind: 'Change request',
        status: 'Applied',
        actor: 'You',
        date: now()
      },
      ...next.activity
    ]
  };
}

export function deleteArticle(
  state: PrototypeState,
  article: Article,
  mode: 'Immediate' | 'Approval' | 'Scheduled'
): PrototypeState {
  const request: Activity = {
    id: id(),
    kbId: article.kbId,
    articleId: article.id,
    name: `Delete article · ${article.name}`,
    kind: 'Change request',
    status: mode === 'Immediate' ? 'Applied' : mode === 'Approval' ? 'Awaiting approval' : 'Scheduled',
    actor: 'You',
    date: now(),
    deletion: true,
    scheduledFor: mode === 'Scheduled' ? new Date(Date.now() + 86400000).toISOString() : undefined
  };
  return {
    ...state,
    articles: mode === 'Immediate' ? state.articles.filter((a) => a.id !== article.id) : state.articles,
    activity: [request, ...state.activity]
  };
}
