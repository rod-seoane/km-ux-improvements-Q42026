import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTableSearchEmptyState } from './DataTableSearchEmptyState';

describe('DataTableSearchEmptyState', () => {
  it('renders the query inside the heading', () => {
    render(<DataTableSearchEmptyState query='widgets' onReset={vi.fn()} />);
    expect(screen.getByText(/no results for/i)).toHaveTextContent('widgets');
  });

  it('renders the helper text', () => {
    render(<DataTableSearchEmptyState query='widgets' onReset={vi.fn()} />);
    expect(screen.getByText(/try adjusting your filters or your query/i)).toBeInTheDocument();
  });

  it('fires onReset when the reset button is clicked', () => {
    const onReset = vi.fn();
    render(<DataTableSearchEmptyState query='widgets' onReset={onReset} />);
    fireEvent.click(screen.getByRole('button', { name: /reset search & filter/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
