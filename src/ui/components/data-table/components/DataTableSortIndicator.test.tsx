import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

import { DataTableSortIndicator } from './DataTableSortIndicator';

describe('DataTableSortIndicator', () => {
  it("renders a neutral updown caret when sort is 'none'", () => {
    render(<DataTableSortIndicator state='none' />);
    expect(screen.getByTestId('sort-indicator-none')).toHaveClass('text-neutral-700');
  });

  it("renders an up caret when sort is 'asc'", () => {
    render(<DataTableSortIndicator state='asc' />);
    expect(screen.getByTestId('sort-indicator-asc')).toBeInTheDocument();
  });

  it("renders a down caret when sort is 'desc'", () => {
    render(<DataTableSortIndicator state='desc' />);
    expect(screen.getByTestId('sort-indicator-desc')).toBeInTheDocument();
  });
});
