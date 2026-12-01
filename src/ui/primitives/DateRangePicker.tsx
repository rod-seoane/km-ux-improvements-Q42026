import * as React from 'react';
import { Button } from '@@/ui/primitives/button';
import { Popover } from '@@/ui/primitives/popover';
import { PopoverContent } from '@@/ui/primitives/popover';
import { PopoverTrigger } from '@@/ui/primitives/popover';
import { cn } from '@@/lib/utils';
import type { DateRange, Matcher } from 'react-day-picker';
import { Calendar } from '@@/ui/primitives/calendar';
import { CalendarDotsIcon } from '@phosphor-icons/react';
import {
  startOfDay as dateFnsStartOfDay,
  endOfDay as dateFnsEndOfDay,
  isToday as dateFnsIsToday,
  isSameDay,
  format,
  subDays,
  startOfWeek,
  endOfWeek,
  subWeeks,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfQuarter,
  endOfQuarter,
  subQuarters,
  startOfYear,
  endOfYear,
  subYears
} from 'date-fns';

const formatCustomLabel = (from: Date, to: Date): string => {
  if (isSameDay(from, to)) return format(from, 'MMM d, yyyy');
  return `${format(from, 'MMM d, yyyy')} – ${format(to, 'MMM d, yyyy')}`;
};

export type DateRangeValue = { from?: number; to?: number; label?: string } | null;

type RangePreset =
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last14'
  | 'last30'
  | 'last90'
  | 'thisWeek'
  | 'lastWeek'
  | 'weekToDate'
  | 'thisMonth'
  | 'lastMonth'
  | 'monthToDate'
  | 'thisQuarter'
  | 'lastQuarter'
  | 'quarterToDate'
  | 'thisYear'
  | 'lastYear'
  | 'yearToDate'
  | 'custom'
  | 'none';

export interface PresetOption {
  key: RangePreset;
  label: string;
}

const DEFAULT_PRESET_OPTIONS: PresetOption[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'last7', label: 'Last 7 days' },
  { key: 'last14', label: 'Last 14 days' },
  { key: 'last30', label: 'Last 30 days' },
  { key: 'thisWeek', label: 'This Week' },
  { key: 'lastWeek', label: 'Last Week' },
  { key: 'thisMonth', label: 'This Month' },
  { key: 'lastMonth', label: 'Last Month' }
];

export const DASHBOARD_PRESET_OPTIONS: PresetOption[] = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'thisWeek', label: 'This Week' },
  { key: 'lastWeek', label: 'Last Week' },
  { key: 'thisMonth', label: 'This Month' },
  { key: 'lastMonth', label: 'Last Month' },
  { key: 'thisQuarter', label: 'This Quarter' },
  { key: 'lastQuarter', label: 'Last Quarter' },
  { key: 'thisYear', label: 'This Year' },
  { key: 'lastYear', label: 'Last Year' }
];

export function DateRangePicker({
  defaultLabel,
  value,
  onApply,
  onClear,
  buttonClassName,
  actionButtonClassName,
  presets = DEFAULT_PRESET_OPTIONS,
  maxDateRange = 0,
  calendarDisabled,
  fullDayRange = false,
  showCustomRangeDates = false,
  align = 'start',
  restartRangeSelection = false
}: {
  defaultLabel?: string;
  value: DateRangeValue;
  onApply: (r: DateRangeValue) => void;
  onClear?: () => void;
  buttonClassName?: string;
  actionButtonClassName?: string;
  presets?: PresetOption[];
  maxDateRange?: number;
  /** When set, passed to the calendar `disabled` matcher (react-day-picker). Omit to allow selecting any date the calendar shows. */
  calendarDisabled?: Matcher | Matcher[];
  fullDayRange?: boolean;
  showCustomRangeDates?: boolean;
  align?: 'start' | 'center' | 'end';
  /** Start a fresh range on the first day click after a completed selection. */
  restartRangeSelection?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [preset, setPreset] = React.useState<RangePreset>('none');
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(undefined);

  // Date utility functions using date-fns
  const getStartOfDay = (d: Date) => dateFnsStartOfDay(d).getTime();
  const getEndOfDay = (d: Date) => dateFnsEndOfDay(d).getTime();

  const getPresetRange = (p: RangePreset): { from?: Date; to?: Date; label?: string } => {
    const now = new Date();

    switch (p) {
      case 'today':
        return { from: now, to: now, label: 'Today' };
      case 'yesterday': {
        const yesterday = subDays(now, 1);
        return { from: yesterday, to: yesterday, label: 'Yesterday' };
      }
      case 'last7':
        return { from: subDays(now, 6), to: now, label: 'Last 7 days' };
      case 'last14':
        return { from: subDays(now, 13), to: now, label: 'Last 14 days' };
      case 'last30':
        return { from: subDays(now, 29), to: now, label: 'Last 30 days' };
      case 'last90':
        return { from: subDays(now, 89), to: now, label: 'Last 90 days' };
      case 'thisWeek':
        return { from: startOfWeek(now), to: endOfWeek(now), label: 'This Week' };
      case 'lastWeek': {
        const lastWeek = subWeeks(now, 1);
        return { from: startOfWeek(lastWeek), to: endOfWeek(lastWeek), label: 'Last Week' };
      }
      case 'weekToDate':
        return { from: startOfWeek(now), to: now, label: 'Week to Date' };
      case 'thisMonth':
        return { from: startOfMonth(now), to: endOfMonth(now), label: 'This Month' };
      case 'lastMonth': {
        const lastMonth = subMonths(now, 1);
        return { from: startOfMonth(lastMonth), to: endOfMonth(lastMonth), label: 'Last Month' };
      }
      case 'monthToDate':
        return { from: startOfMonth(now), to: now, label: 'Month to Date' };
      case 'thisQuarter':
        return { from: startOfQuarter(now), to: endOfQuarter(now), label: 'This Quarter' };
      case 'lastQuarter': {
        const lastQuarter = subQuarters(now, 1);
        return { from: startOfQuarter(lastQuarter), to: endOfQuarter(lastQuarter), label: 'Last Quarter' };
      }
      case 'quarterToDate':
        return { from: startOfQuarter(now), to: now, label: 'Quarter to Date' };
      case 'thisYear':
        return { from: startOfYear(now), to: endOfYear(now), label: 'This Year' };
      case 'lastYear': {
        const lastYear = subYears(now, 1);
        return { from: startOfYear(lastYear), to: endOfYear(lastYear), label: 'Last Year' };
      }
      case 'yearToDate':
        return { from: startOfYear(now), to: now, label: 'Year to Date' };
      default:
        return { from: undefined, to: undefined, label: 'Custom' };
    }
  };

  React.useEffect(() => {
    if (!open) return;
    if (value?.from && value?.to) {
      setDateRange({ from: new Date(value.from), to: new Date(value.to) });
    } else {
      setDateRange(undefined);
    }
  }, [open, value]);

  const apply = () => {
    if (dateRange?.from?.getTime() === value?.from && dateRange?.to?.getTime() === value?.to) {
      setOpen(false);
      return;
    }
    // Check if we have valid date range selection
    if (dateRange?.from && dateRange?.to) {
      let label: string;
      if (preset !== 'none' && preset !== 'custom') {
        label = presets.find((o) => o.key === preset)?.label ?? getPresetRange(preset).label ?? 'Custom';
      } else {
        label = formatCustomLabel(dateRange.from, dateRange.to);
      }

      let fromTime: number;
      if (fullDayRange || dateFnsIsToday(dateRange.from)) {
        fromTime = getStartOfDay(dateRange.from);
      } else {
        fromTime = getEndOfDay(dateRange.from);
      }

      let toTime: number;
      if (!fullDayRange && dateFnsIsToday(dateRange.to)) {
        toTime = getStartOfDay(dateRange.to);
      } else {
        toTime = getEndOfDay(dateRange.to);
      }

      onApply({ from: fromTime, to: toTime, label });
      setOpen(false);
    } else if (dateRange?.from && !dateRange?.to) {
      // Single date selected - use same date for from and to
      let fromTime: number;
      if (fullDayRange || dateFnsIsToday(dateRange.from)) {
        fromTime = getStartOfDay(dateRange.from);
      } else {
        fromTime = getEndOfDay(dateRange.from);
      }

      onApply({
        from: fromTime,
        to: getEndOfDay(dateRange.from),
        label: formatCustomLabel(dateRange.from, dateRange.from)
      });
      setOpen(false);
    }
  };

  const clear = () => {
    // onApply(null);
    // setPreset('none');
    // setDateRange(undefined);
    setOpen(false);
  };

  const handlePresetClick = (p: RangePreset) => {
    setPreset(p);
    const range = getPresetRange(p);
    if (range.from && range.to) {
      setDateRange({ from: range.from, to: range.to });
    }
  };

  const handleClearClick = (e: React.MouseEvent) => {
    setOpen(false);
    e.stopPropagation();
    onClear?.();
    setPreset('none');
    setDateRange(undefined);
  };

  const fmtDate = (ms: number) => format(new Date(ms), 'MMM d, yyyy');

  function getTriggerLabel() {
    if (!value) return defaultLabel ?? '';
    if (showCustomRangeDates && value.label === 'Custom' && value.from && value.to) {
      return `${fmtDate(value.from)} - ${fmtDate(value.to)}`;
    }
    return value.label ?? 'Custom range';
  }
  const triggerLabel = getTriggerLabel();

  return (
    <div className='flex items-center gap-2'>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant='plain' className={cn('cursor-pointer', buttonClassName)}>
            <CalendarDotsIcon className='w-4 h-4' /> {triggerLabel}
          </Button>
        </PopoverTrigger>
        <PopoverContent align={align} className='w-auto p-4'>
          <div className='flex gap-4 '>
            <div className='relative'>
              <Calendar
                mode='range'
                max={maxDateRange}
                defaultMonth={value?.from !== undefined ? new Date(value.from) : undefined}
                selected={dateRange}
                onSelect={(range, day) => {
                  setDateRange(
                    restartRangeSelection && dateRange?.from && dateRange.to ? { from: day, to: undefined } : range
                  );
                  // When user manually selects dates, set preset to 'custom'
                  if (range?.from || range?.to) {
                    setPreset('custom');
                  }
                }}
                {...(calendarDisabled !== undefined ? { disabled: calendarDisabled } : {})}
                numberOfMonths={2}
                // Side-by-side months would otherwise render the same date twice —
                // 31 July appears in the July grid and again in August's first week,
                // where clicking it under an "August" heading selects a July date.
                // Hidden days keep their cell, so the grid doesn't reflow.
                showOutsideDays={false}
                classNames={{
                  months: 'flex gap-4 relative',
                  month: 'space-y-4',
                  // Every highlight is painted on the day button rather than the day
                  // cell. react-day-picker puts data-today on the cell but
                  // data-range-start/end on the button, and the two boxes are sized
                  // differently — the cell by the week's flex layout, the button by
                  // its own aspect-square — so a background on the cell renders
                  // visibly shorter than one on the button.
                  //
                  // Today needs its own digit colour rather than the ghost button's.
                  // That button darkens to action-primary-300 on hover, which is
                  // *lighter* than its resting 500 — fine on white, but it drops to
                  // 1.3:1 over the tinted fill. Deepen the fill and darken the digit
                  // together instead: 5.3:1 at rest, 6.5:1 on hover. White is not an
                  // option here either, at roughly 1.5:1 against the faded green.
                  today:
                    '[&_button]:bg-action-primary/40 [&_button]:text-action-primary-600 [&_button]:hover:bg-action-primary/55 [&_button]:hover:text-action-primary-700',
                  // Range ends are important because the button already carries the
                  // primitive's data-[range-start=true]:bg-primary at a higher
                  // specificity than a descendant selector can reach.
                  range_start: 'rounded-l-md bg-accent [&_button]:bg-action-primary! [&_button]:text-white!',
                  range_end: 'rounded-r-md bg-accent [&_button]:bg-action-primary! [&_button]:text-white!'
                }}
              />
              {maxDateRange > 0 && (
                <p className='text-xs text-black font-semibold mt-2'>Maximum range: {maxDateRange} calendar days</p>
              )}
              <div className='mt-3 flex items-center justify-end gap-2 border-t pt-3'>
                {value?.from && value?.to ? (
                  <Button variant='plain' onClick={handleClearClick}>
                    Clear Filter
                  </Button>
                ) : (
                  <Button variant='secondary' className='cursor-pointer' onClick={clear}>
                    Cancel
                  </Button>
                )}
                <Button variant='primary' className={actionButtonClassName} onClick={apply}>
                  Update
                </Button>
              </div>
            </div>

            <div className='border-l pl-4 w-[170px] max-h-[400px] overflow-y-auto scrollbar-custom'>
              <div className='space-y-1 text-sm'>
                {presets.map((option) => {
                  const isActive = preset === option.key || (preset === 'none' && value?.label === option.label);
                  return (
                    <button
                      key={option.key}
                      type='button'
                      aria-pressed={isActive}
                      onClick={() => handlePresetClick(option.key)}
                      className={cn(
                        'w-full text-left px-3 py-2 rounded-md hover:bg-accent cursor-pointer transition-colors',
                        isActive && 'bg-accent'
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
