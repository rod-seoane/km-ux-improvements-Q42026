import type { Article } from '@@/prototypes/km/model';
export const PDF_EXAMPLE_ID = 'pdf-example';
export const pdfExample = (): Article => {
  const content =
    'Incident reporting protocol\n\nRecord the incident\nCapture the time, affected service, customer impact and steps already attempted. Keep sensitive customer details in the case record.\n\nAssess priority\nFor an outage affecting multiple customers, contact the on-call incident lead. For individual access problems, verify identity and follow the account recovery process.\n\nKeep the customer informed\nExplain the next action and confirm when the customer can expect an update.\n\nSpecialist handoff\nInclude the case number, a concise problem statement and the troubleshooting results. Confirm ownership before ending the handoff.\n\nAfter resolution\nDocument the outcome and review whether the knowledge article needs clearer guidance.\n\nFollow up within one business day.';
  const old = content.replace('\n\nFollow up within one business day.', '');
  return {
    id: PDF_EXAMPLE_ID,
    kbId: 'support',
    name: 'Incident Reporting Protocol',
    format: 'PDF',
    content,
    tags: { Audience: 'Internal', Priority: 'High', Department: 'Operations' },
    size: 0,
    author: 'Alex Morgan',
    created: '2026-11-10T09:00:00Z',
    updated: '2026-11-19T19:03:00Z',
    syncState: 'Not confirmed',
    flow: 'Customer support',
    samplePdf: true,
    summary: {
      text: 'Record incident details, assess impact, contact the incident lead when needed, and confirm ownership during specialist handoff. Document the resolution and follow up within one business day.',
      revision: 2,
      date: '2026-11-19T19:05:00Z'
    },
    versions: [
      {
        revision: 1,
        content: old,
        date: '2026-11-10T09:00:00Z',
        format: 'PDF',
        samplePdf: true,
        author: 'Alex Morgan',
        change: 'Uploaded'
      },
      {
        revision: 2,
        content,
        date: '2026-11-19T19:03:00Z',
        format: 'PDF',
        samplePdf: true,
        author: 'Alex Morgan',
        change: 'Updated'
      }
    ]
  };
};
