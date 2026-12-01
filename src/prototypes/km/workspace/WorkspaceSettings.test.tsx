import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PrototypeProvider, usePrototype } from '@@/prototypes/km/PrototypeContext';
import { WorkspaceSettings } from '@@/prototypes/km/workspace/WorkspaceSettings';
import { Button } from '@@/ui/primitives/button';
function Harness() {
  const context = usePrototype();
  return (
    <>
      <Button onClick={() => context.setMode('Approval')}>Require approval</Button>
      <Button onClick={() => context.setRole('reader')}>Reader mode</Button>
      <WorkspaceSettings base={context.data.bases[0]} />
      <output data-testid='stored-owner'>{context.data.bases[0].reviewOwner ?? 'unset'}</output>
      <output data-testid='request-status'>{context.data.activity[0].status}</output>
    </>
  );
}
function setup() {
  localStorage.clear();
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <PrototypeProvider>
            <Harness />
          </PrototypeProvider>
        )
      }
    ],
    { initialEntries: ['/km-prototype.html/knowledge-bases/support?tab=settings'] }
  );
  render(<RouterProvider router={router} />);
}
describe('workspace review settings', () => {
  it('saves the owner and cadence through the settings form', async () => {
    setup();
    const user = userEvent.setup();
    await user.clear(screen.getByRole('textbox', { name: 'Review owner' }));
    await user.type(screen.getByRole('textbox', { name: 'Review owner' }), 'Knowledge Operations');
    await user.click(screen.getByRole('combobox', { name: 'Review cadence' }));
    await user.click(screen.getByRole('option', { name: 'Annual' }));
    await user.click(screen.getByRole('button', { name: 'Save settings' }));
    await waitFor(() => expect(screen.getByTestId('stored-owner')).toHaveTextContent('Knowledge Operations'));
    expect(screen.getByRole('button', { name: 'Save settings' })).toBeDisabled();
  });
  it('keeps effective settings unchanged while a request awaits approval', async () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Require approval' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Review owner' }), { target: { value: 'Proposed owner' } });
    fireEvent.click(screen.getByRole('button', { name: 'Submit settings for approval' }));
    await waitFor(() => expect(screen.getByTestId('request-status')).toHaveTextContent('Awaiting approval'));
    expect(screen.getByTestId('stored-owner')).toHaveTextContent('unset');
    expect(screen.getByRole('textbox', { name: 'Review owner' })).toHaveValue('Support Operations');
  });
  it('keeps review settings read-only for a reader', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Reader mode' }));
    expect(screen.getByRole('textbox', { name: 'Review owner' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Save settings' })).not.toBeInTheDocument();
  });
});
