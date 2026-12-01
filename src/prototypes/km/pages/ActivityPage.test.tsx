import { useEffect } from 'react';
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PrototypeProvider, STORE, usePrototype } from '@@/prototypes/km/PrototypeContext';
import { seed } from '@@/prototypes/km/model';
import { ActivityPage } from '@@/prototypes/km/pages/ActivityPage';
import { reviewPeriod } from '@@/prototypes/km/workspace/review-model';
function Reader() {
  const { setRole } = usePrototype();
  useEffect(() => {
    setRole('reader');
  }, [setRole]);
  return null;
}
function setup(search = '', embedded = false, reader = false) {
  localStorage.clear();
  localStorage.setItem(STORE, JSON.stringify(seed()));
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <PrototypeProvider>
            {reader && <Reader />}
            <ActivityPage
              {...(embedded
                ? {
                    embeddedKbId: 'support',
                    activityKind: 'Synchronization' as const,
                    reviewPeriod: reviewPeriod('quarterly')
                  }
                : {})}
            />
          </PrototypeProvider>
        )
      }
    ],
    { initialEntries: [`/km-prototype.html/activity${search}`] }
  );
  render(<RouterProvider router={router} />);
  return router;
}
describe('Sync Activity', () => {
  it('filters the recent feed without changing the organization summary', async () => {
    setup();
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
    await userEvent.click(screen.getByRole('button', { name: 'Filter Status' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Partial failure' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters' }));
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });
  it('combines multiple knowledge base selections and activity/status filters', async () => {
    const router = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Filter Knowledge Bases' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Account Access & Security' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Billing & Payments' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(router.state.location.search).toContain('kb=support');
    expect(router.state.location.search).toContain('kb=billing');
    await userEvent.click(screen.getByRole('button', { name: 'Filter Activity' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Synchronization' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('article')).toHaveAccessibleName('Sync articles · Account Access & Security');
  });
  it('opens deep-linked failures and keeps expansion in the URL', () => {
    const router = setup('?kb=escalation&job=sync-1');
    const card = screen.getByRole('article', { name: 'Sync articles · Escalation Procedures' });
    expect(within(card).getByRole('alert')).toHaveTextContent('connection timed out');
    expect(within(card).getByRole('link', { name: 'Open Knowledge Base' })).toHaveAttribute(
      'href',
      '/km-prototype.html/knowledge-bases/escalation'
    );
    fireEvent.click(within(card).getByRole('button', { name: 'Hide details' }));
    expect(router.state.location.search).not.toContain('job=');
    expect(router.state.location.search).toContain('kb=escalation');
    fireEvent.click(within(card).getByRole('button', { name: 'View details' }));
    expect(router.state.location.search).toContain('job=sync-1');
  });
  it('confirms retry, retains the failed history and leaves pending requests unchanged', async () => {
    setup('?job=sync-1');
    const before = JSON.parse(localStorage.getItem(STORE)!);
    fireEvent.click(screen.getByRole('button', { name: 'Sync articles' }));
    expect(screen.getByRole('dialog')).toHaveTextContent('Escalation Procedures');
    fireEvent.click(screen.getByRole('button', { name: 'Run synchronization' }));
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(5));
    const after = JSON.parse(localStorage.getItem(STORE)!);
    expect(after.activity[0].status).toBe('Succeeded');
    expect(after.activity[0].kbId).toBe('escalation');
    expect(after.activity.find((job: { id: string }) => job.id === 'sync-1').status).toBe('Partial failure');
    expect(after.activity.filter((job: { kind: string }) => job.kind === 'Change request')).toEqual(
      before.activity.filter((job: { kind: string }) => job.kind === 'Change request')
    );
    expect(screen.getByRole('alert')).toHaveTextContent('connection timed out');
  });
  it('keeps approvals separate from synchronization and exposes requested content', () => {
    setup('?job=request-1');
    expect(screen.getByText('Requested content')).toBeInTheDocument();
    const before = JSON.parse(localStorage.getItem(STORE)!);
    fireEvent.click(screen.getByRole('button', { name: 'Approve request' }));
    const after = JSON.parse(localStorage.getItem(STORE)!);
    expect(after.activity.find((job: { id: string }) => job.id === 'request-1').status).toBe('Applied');
    expect(after.activity.filter((job: { kind: string }) => job.kind === 'Synchronization')).toEqual(
      before.activity.filter((job: { kind: string }) => job.kind === 'Synchronization')
    );
  });
  it('restricts reader actions while showing failure and request details', async () => {
    setup('?job=sync-1&job=request-1', false, true);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Approve request' })).not.toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Sync articles' })).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('connection timed out');
    expect(screen.getByText('Requested content')).toBeInTheDocument();
  });
  it('retains workspace scope and review period when clearing an embedded status filter', async () => {
    const router = setup('?tab=sync&period=quarterly&kb=billing&status=Partial+failure', true);
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('No activity matches these filters')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show all statuses' }));
    expect(screen.getByRole('article')).toHaveAccessibleName('Sync articles · Account Access & Security');
    expect(router.state.location.search).toContain('tab=sync');
    expect(router.state.location.search).toContain('period=quarterly');
    expect(screen.queryByRole('button', { name: 'Filter Knowledge Bases' })).not.toBeInTheDocument();
  });
});
