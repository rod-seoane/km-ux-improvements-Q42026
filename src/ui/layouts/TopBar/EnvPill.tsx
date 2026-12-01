import { cn } from '@@/lib/utils';
import { type Environment, getEnvironmentPillClass } from '@@/lib/env';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';

interface EnvPillProps {
  env: Exclude<Environment, 'production'> | null;
  label: string | null;
  onToggle: () => void;
}

export function EnvPill({ env, label, onToggle }: EnvPillProps) {
  if (!env || !label) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type='button'
          aria-label={`Env indicator: ${label}`}
          onClick={onToggle}
          className={cn(
            'inline-flex items-center px-2 py-0.5 rounded-full text-xs! font-semibold!',
            getEnvironmentPillClass(env)
          )}
        >
          {label}
        </button>
      </TooltipTrigger>
      <TooltipContent>Click to toggle color strip</TooltipContent>
    </Tooltip>
  );
}
