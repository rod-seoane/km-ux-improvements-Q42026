import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';

interface InstanceIndicatorProps {
  name: string;
  /** Tooltip text shown instead of the change-instance hint, e.g. where instances don't apply. */
  note?: string;
}

export function InstanceIndicator({ name, note }: InstanceIndicatorProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          role='status'
          tabIndex={0}
          aria-label={`Current instance: ${name}`}
          className='flex items-center gap-2 px-2 py-1 rounded cursor-default text-sm whitespace-nowrap text-body-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
        >
          <span className='font-semibold tracking-[0.24px]'>Instance:</span>
          <span className='max-w-[200px] truncate text-neutral-400'>{name}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <p className='font-semibold'>{name}</p>
        <p>
          {note ??
            'To change instance, go to CxPortal Home and press the change instance button in the current instance panel.'}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}
