import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { PrototypeProvider, STORE } from '@@/prototypes/km/PrototypeContext';
import { seed, type PrototypeState } from '@@/prototypes/km/model';
import { Workspace } from '@@/prototypes/km/workspace/Workspace';
vi.mock('@@/ui/primitives/chart', () => ({
  ChartContainer: () => null,
  ChartTooltip: () => null,
  ChartTooltipContent: () => null
}));
function setup(search = '', data: PrototypeState = seed()) {
  localStorage.clear();
  localStorage.setItem(STORE, JSON.stringify(data));
  const router = createMemoryRouter(
    [
      {
        path: '/km-prototype.html/knowledge-bases/:kbId',
        element: (
          <PrototypeProvider>
            <Workspace />
          </PrototypeProvider>
        )
      }
    ],
    { initialEntries: [`/km-prototype.html/knowledge-bases/support${search}`] }
  );
  render(<RouterProvider router={router} />);
  return router;
}
describe('Knowledge Base workspace', () => {
  it('explains the illustrative usage metrics and collapses priorities without losing the overview', async () => {
    setup();
    const user = userEvent.setup();
    await user.hover(screen.getByRole('button', { name: 'About Answer Rate' }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Query telemetry is illustrative.');
    await user.unhover(screen.getByRole('button', { name: 'About Answer Rate' }));
    await user.click(screen.getByRole('button', { name: 'Collapse priorities' }));
    expect(screen.queryByRole('button', { name: 'Close content gaps' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Room to grow' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Expand priorities' }));
    expect(screen.getByRole('button', { name: 'Close content gaps' })).toBeInTheDocument();
  });
  it('opens performance and storage actions in the same KB with the intended sorting', async () => {
    const router = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Review content performance' }));
    expect(router.state.location.pathname).toBe('/km-prototype.html/knowledge-bases/support');
    expect(router.state.location.search).toContain('tab=articles');
    expect(router.state.location.search).toContain('sort=coverage');
    expect(router.state.location.search).toContain('direction=asc');
    await userEvent.click(screen.getByRole('tab', { name: 'Overview' }));
    fireEvent.click(screen.getByRole('button', { name: 'Inspect largest articles' }));
    expect(router.state.location.search).toContain('sort=size');
    expect(router.state.location.search).toContain('direction=desc');
  });
  it('keeps request history independent of the selected review period', () => {
    const state = seed();
    state.activity.unshift({
      ...state.activity[0],
      id: 'old-support-request',
      kbId: 'support',
      date: '2026-01-02T10:00:00Z'
    });
    const router = setup('?period=bimonthly', state);
    expect(screen.getByText('1 Open')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Review open requests' }));
    expect(router.state.location.search).toContain('tab=changes');
    expect(router.state.location.search).toContain('status=Awaiting+approval');
    expect(screen.getByText(state.activity[0].name, { exact: false })).toBeInTheDocument();
  });
  it('does not change data when the review confirmation is cancelled', () => {
    setup();
    const before = localStorage.getItem(STORE);
    fireEvent.click(screen.getByRole('button', { name: 'Mark period reviewed' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Keep reviewing' }));
    expect(localStorage.getItem(STORE)).toBe(before);
    expect(screen.getByRole('button', { name: 'Mark period reviewed' })).toBeEnabled();
  });
  it('shows empty inventory and no sync runs for an empty KB', () => {
    const state = seed();
    state.articles = state.articles.filter((article) => article.kbId !== 'support');
    state.activity = state.activity.filter((job) => job.kbId !== 'support');
    setup('', state);
    expect(screen.getByText('Add articles to explore the sample query-performance scenario.')).toBeInTheDocument();
    expect(screen.getByText('No synchronization runs were recorded for this review period.')).toBeInTheDocument();
    expect(screen.getByText('0.0%')).toBeInTheDocument();
  });

  it('keeps the article list in the KB and cannot clear its scope', async () => {
    const router = setup('?tab=articles');
    expect(screen.getByRole('link', { name: 'Reset a forgotten password' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Refund eligibility and timelines' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: 'Search documents' }), { target: { value: 'password' } });
    await waitFor(() =>
      expect(screen.queryByRole('link', { name: 'Unlock a customer account' })).not.toBeInTheDocument()
    );
    const show = screen.queryByRole('button', { name: /Show filters/ });
    if (show) fireEvent.click(show);
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters' }));
    expect(screen.getByRole('link', { name: 'Unlock a customer account' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Refund eligibility and timelines' })).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/km-prototype.html/knowledge-bases/support');
  });
  it('changes the review window without leaving the workspace', async () => {
    setup();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Quarterly' }));
    await user.click(screen.getByRole('button', { name: 'This Year' }));
    await user.click(screen.getByRole('button', { name: 'Update' }));
    expect(screen.getByRole('heading', { name: 'Custom range Review' })).toBeInTheDocument();
    expect(screen.getByText('Sample telemetry · 1 Jan – 24 Nov 2026')).toBeInTheDocument();
  });
  it('records a sync review without approving a pending request', async () => {
    const state = seed();
    state.activity.unshift({
      ...state.activity[0],
      id: 'support-request',
      kbId: 'support',
      articleId: 'reset',
      proposed: { ...state.articles[0], name: 'Proposed password guidance' }
    });
    setup('', state);
    fireEvent.click(screen.getByRole('button', { name: 'Mark period reviewed' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm review complete' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Period reviewed' })).toBeDisabled());
    const stored = JSON.parse(localStorage.getItem(STORE)!);
    expect(stored.activity.find((job: { id: string }) => job.id === 'support-request').status).toBe(
      'Awaiting approval'
    );
    expect(stored.activity.filter((job: { kind: string }) => job.kind === 'Synchronization')).toHaveLength(
      state.activity.filter((job) => job.kind === 'Synchronization').length
    );
  });
});
