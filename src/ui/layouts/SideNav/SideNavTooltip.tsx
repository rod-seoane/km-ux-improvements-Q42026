import * as React from 'react';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { cn } from '@@/lib/utils';
import type { SideNavTheme } from './types';

interface SideNavTooltipProps {
  content: string;
  show: boolean;
  children: React.ReactNode;
  theme: SideNavTheme;
}

export const SideNavTooltip = ({ content, show, children }: SideNavTooltipProps) => {
  if (!show) {
    return <>{children}</>;
  }

  const tooltipBgColor = 'bg-action-primary';
  const tooltipArrowColor = 'bg-action-primary fill-action-primary';

  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side='right'
        sideOffset={0}
        className={cn(tooltipBgColor, 'text-white', 'text-base')}
        arrowClassName={tooltipArrowColor}
      >
        {content}
      </TooltipContent>
    </Tooltip>
  );
};
