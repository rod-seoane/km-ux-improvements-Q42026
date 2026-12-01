import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SimpleDialog } from '@@/prototypes/km/components';

describe('prototype form dialogs', () => {
  it('requires a nonblank name and then saves the entered values', async () => {
    const submit = vi.fn();
    render(
      <SimpleDialog
        title='Create knowledge base'
        description='Local sample data'
        initial={{ name: '' }}
        fields={[{ name: 'name', label: 'Name', required: true }]}
        onSubmit={submit}
        onClose={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Name is required');
    expect(submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Customer support' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(submit).toHaveBeenCalledWith({ name: 'Customer support' }, expect.anything()));
  });
  it('lets users cancel without applying changes', () => {
    const submit = vi.fn();
    const close = vi.fn();
    render(
      <SimpleDialog
        title='Edit settings'
        description='Local sample data'
        initial={{ name: 'Original' }}
        fields={[{ name: 'name', label: 'Name' }]}
        onSubmit={submit}
        onClose={close}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(close).toHaveBeenCalledOnce();
    expect(submit).not.toHaveBeenCalled();
  });
});
