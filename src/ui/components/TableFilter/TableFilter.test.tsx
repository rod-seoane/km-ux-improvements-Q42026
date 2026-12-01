import { describe, it, expect, vi } from 'vitest';
import { render, screen, userEvent } from '@@/test/helpers';
import { TableFilter } from '@@/ui/components/TableFilter/TableFilter';

describe('TableFilter', () => {
  it('renders the label', () => {
    render(<TableFilter label='Status' />);

    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('does not show a count badge when inactive', () => {
    render(<TableFilter label='Status' count={3} />);

    expect(screen.queryByText('3')).not.toBeInTheDocument();
  });

  it('shows the count badge when active with a positive count', () => {
    render(<TableFilter label='Status' active count={3} />);

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('hides the count badge when active but count is 0', () => {
    render(<TableFilter label='Status' active count={0} />);

    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('sets aria-pressed to reflect the active prop', () => {
    render(<TableFilter label='Status' active />);

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('defaults aria-pressed to false when inactive', () => {
    render(<TableFilter label='Status' />);

    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<TableFilter label='Status' onClick={onClick} />);

    await user.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('forwards aria-expanded and aria-haspopup for use as a popover trigger', () => {
    render(<TableFilter label='Status' aria-expanded={true} aria-haspopup='dialog' />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
  });

  it('forwards ref', () => {
    const ref = { current: null };
    render(<TableFilter ref={ref} label='Status' />);

    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });
  it('shows the horizontal summary only when requested', () => {
    const { rerender } = render(<TableFilter label='Tags' showSelectionSummary />);
    expect(screen.getByText('All')).toBeInTheDocument();
    rerender(<TableFilter label='Tags' showSelectionSummary active count={2} />);
    expect(screen.getByText('2 selected')).toBeInTheDocument();
  });
});
