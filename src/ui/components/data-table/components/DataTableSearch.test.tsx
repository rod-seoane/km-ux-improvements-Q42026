import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { DataTableSearch } from './DataTableSearch';

describe('DataTableSearch', () => {
  it('debounces onChange by the configured ms', () => {
    vi.useFakeTimers();
    const onChange = vi.fn();
    render(<DataTableSearch value='' onChange={onChange} debounceMs={200} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'ada' } });
    expect(onChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(onChange).toHaveBeenCalledWith('ada');
    vi.useRealTimers();
  });
});
