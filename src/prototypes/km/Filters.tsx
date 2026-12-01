import { useId } from 'react';
import { Popover } from '@@/ui/primitives/popover';
import { PopoverTrigger } from '@@/ui/primitives/popover';
import { PopoverContent } from '@@/ui/primitives/popover';
import { TableFilter } from '@@/ui/components/TableFilter/TableFilter';
import { Checkbox } from '@@/ui/primitives/checkbox';
import { Label } from '@@/ui/primitives/label';
import { Button } from '@@/ui/primitives/button';
export function RailFilter({
  label,
  options,
  selected,
  onChange,
  description,
  showSelectionSummary = false
}: {
  label: string;
  description?: string;
  showSelectionSummary?: boolean;
  options: (string | { value: string; label: string })[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  const id = useId();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <TableFilter
          showSelectionSummary={showSelectionSummary}
          label={label}
          active={selected.length > 0}
          count={selected.length}
          aria-label={`Filter ${label}`}
        />
      </PopoverTrigger>
      <PopoverContent align='start' className='w-72 space-y-3'>
        <h3 className='text-base font-semibold'>{label}</h3>
        {description && <p className='text-xs text-body-secondary'>{description}</p>}
        {options.map((option, index) => (
          <div key={typeof option === 'string' ? option : option.value} className='flex items-center gap-2'>
            <Checkbox
              id={`${id}-${index}`}
              checked={selected.includes(typeof option === 'string' ? option : option.value)}
              onCheckedChange={(value) =>
                onChange(
                  value
                    ? [...selected, typeof option === 'string' ? option : option.value]
                    : selected.filter((item) => item !== (typeof option === 'string' ? option : option.value))
                )
              }
            />
            <Label htmlFor={`${id}-${index}`} className='text-sm font-normal'>
              {typeof option === 'string' ? option : option.label}
            </Label>
          </div>
        ))}
        <Button variant='ghost' size='xs' onClick={() => onChange([])}>
          Clear selection
        </Button>
      </PopoverContent>
    </Popover>
  );
}
