import { cn } from '@@/lib/utils';

export interface DateTimeComboTime {
  hours: number;
  minutes: number;
}

export interface DateTimeComboProps {
  label?: string;
  date: string;
  time: DateTimeComboTime;
  onDateChange: (date: string) => void;
  onTimeChange: (time: DateTimeComboTime) => void;
  disabled?: boolean;
  className?: string;
}

function formatTimeValue(time: DateTimeComboTime): string {
  return `${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}`;
}

function parseTimeValue(value: string): DateTimeComboTime {
  const [hours, minutes] = value.split(':').map(Number);
  return { hours: hours ?? 0, minutes: minutes ?? 0 };
}

/**
 * Paired date + time inputs in a single bordered row.
 *
 * Deliberately renders no icons of its own: browsers draw their own calendar /
 * clock picker affordance inside `date`/`time` inputs, and Firefox exposes no
 * pseudo-element to hide it (mozilla bug 1830890). Adding ours on top produced
 * a duplicate glyph there, so the native affordance is the single source — which
 * also keeps click-to-open working for free. The cost is that the glyph isn't
 * tokenized and Firefox draws nothing for `time`.
 *
 * `label` is not rendered visibly — pair this with `FieldLabel` inside a
 * `Field`. It's used to derive a per-input `aria-label` (`"<label> date"` /
 * `"<label> time"`), since one visible label can't name two inputs.
 */
export function DateTimeCombo({
  label,
  date,
  time,
  onDateChange,
  onTimeChange,
  disabled = false,
  className
}: DateTimeComboProps) {
  return (
    <div
      className={cn(
        'flex h-6 min-w-0 items-stretch rounded-sm border border-input bg-neutral-0 focus-within:border-ring',
        className
      )}
      data-slot='date-time-combo'
    >
      {/* The date cell absorbs the squeeze in narrow containers; the time cell keeps its
          intrinsic width, since "09:00" has nothing to give up. Both need min-w-0 —
          flex's default min-width:auto would otherwise force the whole combo to overflow. */}
      <div className='flex min-w-0 flex-1 items-center border-r border-input px-2'>
        <input
          type='date'
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          disabled={disabled}
          aria-label={label ? `${label} date` : undefined}
          className='w-full min-w-0 bg-transparent text-sm! text-body-primary outline-none [color-scheme:light] disabled:text-neutral-300'
        />
      </div>
      <div className='flex shrink-0 items-center px-2'>
        <input
          type='time'
          value={formatTimeValue(time)}
          onChange={(e) => onTimeChange(parseTimeValue(e.target.value))}
          disabled={disabled}
          aria-label={label ? `${label} time` : undefined}
          className='w-full min-w-0 bg-transparent text-sm! text-body-primary outline-none [color-scheme:light] disabled:text-neutral-300'
        />
      </div>
    </div>
  );
}
