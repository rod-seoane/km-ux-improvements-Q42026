import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@@/test/helpers';
import { ChangeRequestFields } from './ChangeRequestFieldsSection';

// Simulates US Eastern regardless of the machine's timezone: daylight time (UTC-4) in October,
// standard time (UTC-5) in January.
const easternOffset = (date: Date) => (date.getUTCMonth() >= 2 && date.getUTCMonth() <= 9 ? 240 : 300);

describe('ChangeRequestFields schedule input', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-10-19T16:00:00Z'));
    vi.spyOn(Date.prototype, 'getTimezoneOffset').mockImplementation(function (this: Date) {
      return easternOffset(this);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  const renderWithSchedule = (scheduleDatestamp: number) =>
    render(<ChangeRequestFields value={{ criticality: 'NORMAL', scheduleDatestamp }} onChange={() => {}} />);

  it('displays a date across a DST boundary in that date’s local time', () => {
    // 2027-01-01 01:00 EST
    renderWithSchedule(Date.UTC(2027, 0, 1, 6, 0));
    expect(screen.getByLabelText('Schedule For (Optional)')).toHaveValue('2027-01-01T01:00');
  });

  it('displays midnight on a date across a DST boundary as 00:00', () => {
    // 2027-01-01 00:00 EST
    renderWithSchedule(Date.UTC(2027, 0, 1, 5, 0));
    expect(screen.getByLabelText('Schedule For (Optional)')).toHaveValue('2027-01-01T00:00');
  });

  it('displays a date in the current DST period unchanged', () => {
    // 2026-10-22 01:00 EDT
    renderWithSchedule(Date.UTC(2026, 9, 22, 5, 0));
    expect(screen.getByLabelText('Schedule For (Optional)')).toHaveValue('2026-10-22T01:00');
  });
});
