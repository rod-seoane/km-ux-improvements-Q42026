import type { Article } from '@@/prototypes/km/model';
export const TXT_EXAMPLE_ID = 'txt-example';
export function txtExample(): Article {
  const content =
    '# DC Net Service Satisfaction SMS Campaign\n\n**Campaign Name:** DC Net Service Satisfaction Survey\n\n**Type:** SMS Campaign\n\n**Start Date:** November 5, 2025\n\n## Schedule\n\n- Message 1: Send immediately at **09:00 AM**.\n- Message 2: Send **2 hours later** at 11:00 AM.\n- Message 3: Send **24 hours after Message 2**, on November 6 at 11:00 AM.\n\n---\n\n## Messages\n\n### Message 1\nHello! DC Net values your feedback. Please take a quick survey about our services: [Survey Link]\n\n### Message 2\nReminder: Your opinion matters! Complete the DC Net survey here: [Survey Link]\n\n### Message 3\nLast chance to share your thoughts! The survey closes soon: [Survey Link]. Thank you for helping us improve.\n\n## Review checklist\n\n- [ ] Confirm the survey link.\n- [ ] Verify audience consent.\n- [ ] Check the message schedule.';
  return {
    id: TXT_EXAMPLE_ID,
    kbId: 'support',
    name: 'DC Net Service Satisfaction SMS Campaign',
    format: 'TXT',
    content,
    tags: { Priority: 'High', Audience: 'Internal', Department: 'Sales' },
    size: new Blob([content]).size,
    author: 'Alex Morgan',
    created: '2026-11-10T09:00:00Z',
    updated: '2026-11-19T19:03:00Z',
    syncState: 'Not confirmed',
    flow: 'Customer support',
    summary: {
      text: 'DC Net service feedback survey via SMS: invitation at 9 AM, reminder at 11 AM, and final call the next day at 11 AM, each with a survey link.',
      revision: 2,
      date: '2026-11-19T19:05:00Z'
    },
    versions: [
      {
        revision: 1,
        content: content.split('## Review checklist')[0],
        date: '2026-11-10T09:00:00Z',
        format: 'TXT',
        author: 'Alex Morgan',
        change: 'Uploaded'
      },
      { revision: 2, content, date: '2026-11-19T19:03:00Z', format: 'TXT', author: 'Alex Morgan', change: 'Updated' }
    ]
  };
}
