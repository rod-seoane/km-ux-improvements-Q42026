import { describe, it, expect, vi } from 'vitest';
import { render, screen, within, userEvent } from '@@/test/helpers';
import { FilterPanelLayout } from './FilterPanelLayout';

describe('FilterPanelLayout', () => {
  it('docks the FilterPanel rail beside the main content', () => {
    render(
      <FilterPanelLayout
        title='Filters'
        activeFilterCount={1}
        onClearFilters={vi.fn()}
        railContent={<div>rail-control</div>}
      >
        <div>main-content</div>
      </FilterPanelLayout>
    );

    const rail = screen.getByRole('region', { name: 'Filters' });
    expect(rail).toBeInTheDocument();
    expect(screen.getByText('main-content')).toBeInTheDocument();
    // The rail control lives inside the FilterPanel region; the main content does not.
    expect(within(rail).getByText('rail-control')).toBeInTheDocument();
    expect(within(rail).queryByText('main-content')).not.toBeInTheDocument();
  });

  it('collapsing the rail hides its content but keeps main content visible', async () => {
    const user = userEvent.setup();
    render(
      <FilterPanelLayout
        title='Filters'
        activeFilterCount={0}
        onClearFilters={vi.fn()}
        railContent={<div>rail-control</div>}
      >
        <div>main-content</div>
      </FilterPanelLayout>
    );

    await user.click(screen.getByRole('button', { name: 'Hide filters' }));
    expect(screen.getByText('rail-control')).not.toBeVisible();
    expect(screen.getByText('main-content')).toBeVisible();
  });
});
