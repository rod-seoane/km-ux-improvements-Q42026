import { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@@/test/helpers';
import { FilterPanel } from './FilterPanel';

describe('FilterPanel', () => {
  beforeEach(() => localStorage.clear());

  it('expanded: renders title, children and Clear Filters', () => {
    render(
      <FilterPanel isOpen activeFilterCount={2} onClearFilters={vi.fn()}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.getByRole('region', { name: /filters/i })).toBeInTheDocument();
    expect(screen.getByText('child-control')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /clear filters/i })).toBeEnabled();
  });

  it('collapsed: hides children and shows the show-filters toggle', () => {
    render(
      <FilterPanel isOpen={false} activeFilterCount={0} onClearFilters={vi.fn()}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.getByText('child-control')).not.toBeVisible();
    expect(screen.getByRole('button', { name: /show filters/i })).toBeInTheDocument();
  });

  it('keeps children mounted across collapse so their own state survives', () => {
    function Counter() {
      const [count, setCount] = useState(0);
      return (
        <button type='button' onClick={() => setCount((c) => c + 1)}>
          picked {count}
        </button>
      );
    }
    const { rerender } = render(
      <FilterPanel isOpen>
        <Counter />
      </FilterPanel>
    );
    fireEvent.click(screen.getByRole('button', { name: 'picked 0' }));

    rerender(
      <FilterPanel isOpen={false}>
        <Counter />
      </FilterPanel>
    );
    rerender(
      <FilterPanel isOpen>
        <Counter />
      </FilterPanel>
    );

    expect(screen.getByRole('button', { name: 'picked 1' })).toBeVisible();
  });

  it('expanded: shows the active-count badge', () => {
    render(
      <FilterPanel isOpen activeFilterCount={2}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('expanded: shows no badge when no filters are active', () => {
    render(
      <FilterPanel isOpen activeFilterCount={0}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('names the active count on the toggle, so it is not sighted-only', () => {
    render(
      <FilterPanel isOpen activeFilterCount={2}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.getByRole('button', { name: 'Hide filters, 2 applied' })).toBeInTheDocument();
  });

  it('collapsed: shows the active-count badge when filters are active', () => {
    render(
      <FilterPanel isOpen={false} activeFilterCount={3}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('collapsed: shows no badge when no filters are active', () => {
    render(
      <FilterPanel isOpen={false} activeFilterCount={0}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('Clear Filters is disabled when activeFilterCount is 0', () => {
    render(
      <FilterPanel isOpen activeFilterCount={0} onClearFilters={vi.fn()}>
        <div>child-control</div>
      </FilterPanel>
    );
    expect(screen.getByRole('button', { name: /clear filters/i })).toBeDisabled();
  });

  it('calls onClearFilters when Clear Filters is clicked', () => {
    const onClear = vi.fn();
    render(
      <FilterPanel isOpen activeFilterCount={1} onClearFilters={onClear}>
        <div>child-control</div>
      </FilterPanel>
    );
    fireEvent.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('controlled: clicking the toggle calls onOpenChange with the next state', () => {
    const onOpenChange = vi.fn();
    render(
      <FilterPanel isOpen onOpenChange={onOpenChange} activeFilterCount={0}>
        <div>child-control</div>
      </FilterPanel>
    );
    fireEvent.click(screen.getByRole('button', { name: /hide filters/i }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('uncontrolled: persists collapse state to localStorage', () => {
    render(
      <FilterPanel storageKey='al-filters' activeFilterCount={0} onClearFilters={vi.fn()}>
        <div>child-control</div>
      </FilterPanel>
    );
    // defaultOpen is true, so the panel is expanded and shows "Hide filters".
    fireEvent.click(screen.getByRole('button', { name: /hide filters/i }));
    expect(localStorage.getItem('al-filters')).toBe('false');
  });
});
