import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@@/test/helpers';
import { DateRangePicker } from './DateRangePicker';

describe('DateRangePicker', () => {
  it('applies a preset using the label from the presets prop', () => {
    const onApply = vi.fn();
    render(<DateRangePicker value={null} onApply={onApply} presets={[{ key: 'last14', label: 'Last 2 weeks' }]} />);

    // value is null, so the trigger is the only button initially.
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: 'Last 2 weeks' }));
    fireEvent.click(screen.getByRole('button', { name: /update/i }));

    expect(onApply).toHaveBeenCalledWith(expect.objectContaining({ label: 'Last 2 weeks' }));
  });

  it('can replace both ends of an existing range with two calendar clicks', () => {
    const onApply = vi.fn();
    render(
      <DateRangePicker
        value={{ from: new Date(2026, 9, 1).getTime(), to: new Date(2026, 11, 31).getTime(), label: 'Quarterly' }}
        onApply={onApply}
        fullDayRange
        restartRangeSelection
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Quarterly' }));
    const from = new Date(2026, 10, 10);
    const to = new Date(2026, 10, 18);
    fireEvent.click(document.querySelector(`button[data-day="${from.toLocaleDateString()}"]`)!);
    fireEvent.click(document.querySelector(`button[data-day="${to.toLocaleDateString()}"]`)!);
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(onApply).toHaveBeenCalledWith(
      expect.objectContaining({
        from: from.getTime(),
        to: new Date(2026, 10, 18, 23, 59, 59, 999).getTime()
      })
    );
  });

  const applyPreset = (presetKey: string, label: string, props: Record<string, unknown> = {}) => {
    const onApply = vi.fn();
    render(
      <DateRangePicker value={null} onApply={onApply} presets={[{ key: presetKey as never, label }]} {...props} />
    );
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: label }));
    fireEvent.click(screen.getByRole('button', { name: /update/i }));
    return onApply.mock.calls[0][0] as { from: number; to: number; label: string };
  };

  it('with fullDayRange, a multi-day preset spans start-of-day to end-of-day', () => {
    const arg = applyPreset('last14', 'Last 2 weeks', { fullDayRange: true });
    const from = new Date(arg.from);
    const to = new Date(arg.to);
    expect([from.getHours(), from.getMinutes(), from.getSeconds()]).toEqual([0, 0, 0]);
    expect([to.getHours(), to.getMinutes(), to.getSeconds()]).toEqual([23, 59, 59]);
    expect(from.getTime()).toBeLessThan(to.getTime());
  });

  it('without fullDayRange, legacy boundary behavior is preserved', () => {
    // Legacy: from (not today) -> end-of-day; to (today) -> start-of-day.
    const arg = applyPreset('last14', 'Last 2 weeks');
    const from = new Date(arg.from);
    const to = new Date(arg.to);
    expect(from.getHours()).toBe(23);
    expect([to.getHours(), to.getMinutes(), to.getSeconds()]).toEqual([0, 0, 0]);
  });

  it('shows formatted dates on the trigger for a custom range when enabled', () => {
    const from = new Date(2026, 0, 2).getTime(); // Jan 2, 2026
    const to = new Date(2026, 0, 9).getTime(); // Jan 9, 2026
    render(<DateRangePicker value={{ from, to, label: 'Custom' }} onApply={vi.fn()} showCustomRangeDates />);
    expect(screen.getByRole('button')).toHaveTextContent('Jan 2, 2026 - Jan 9, 2026');
  });

  it('shows the label (not dates) for a custom range when the flag is off', () => {
    const from = new Date(2026, 0, 2).getTime();
    const to = new Date(2026, 0, 9).getTime();
    render(<DateRangePicker value={{ from, to, label: 'Custom' }} onApply={vi.fn()} />);
    expect(screen.getByRole('button')).toHaveTextContent('Custom');
    expect(screen.getByRole('button')).not.toHaveTextContent('Jan 2, 2026');
  });
});
