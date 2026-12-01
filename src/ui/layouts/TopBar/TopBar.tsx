import React from 'react';
import { Tooltip } from '@@/ui/primitives/tooltip';
import { TooltipContent } from '@@/ui/primitives/tooltip';
import { TooltipTrigger } from '@@/ui/primitives/tooltip';
import { Button } from '@@/ui/primitives/button';
import { cn } from '@@/lib/utils';
import type { TopBarActionButton, TopBarProps } from './types';
import { InstanceIndicator } from './InstanceIndicator';
import { useEnvIndicator } from '@@/lib/hooks/useEnvIndicator';
import { EnvStripe } from './EnvStripe';
import { EnvPill } from './EnvPill';
import { BreadcrumbSlot } from '@@/ui/layouts/TopBar/BreadcrumbSlot';

/**
 * Bordered 32px utility button with an optional unread badge
 * (Figma "Button Icon Small" + "Counter", brand frame 6742:99209 › Header).
 */
function ActionButton({ icon, onClick, ariaLabel, tooltipContent, badge, isActive }: TopBarActionButton) {
  const label = badge ? `${ariaLabel}, ${badge} unread` : ariaLabel;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant='secondary'
          size='icon'
          onClick={onClick}
          aria-label={label}
          aria-pressed={isActive}
          className={cn(
            'relative size-8 rounded-sm border p-2 text-action-primary [&_svg:not([class*="size-"])]:size-4',
            // Held-down state.
            isActive && 'border-border-active-primary-hover bg-action-primary-100'
          )}
        >
          {icon}
          {!!badge && (
            <span
              aria-hidden='true'
              className='absolute -top-[5px] left-[22px] flex h-[18px] min-w-[18px] items-center justify-center rounded-full border border-border-active-primary bg-action-primary px-1 text-caption-read leading-4 text-body-on-dark'
            >
              {badge > 9 ? '9+' : badge}
            </span>
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{tooltipContent}</p>
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * Site header (Figma brand frame 6742:99209 › Header): breadcrumbs on the left
 * (filled by PageLayoutHeader via BreadcrumbSlot), instance context and utility buttons on the right, on the shared shell surface. The
 * product wordmark and the signed-in account live in the side nav.
 */
export function TopBar({
  actionButtons,
  trailingContent,
  showEnvironmentIndicator = true,
  showInstanceIndicator = false,
  instanceName = 'No instance selected',
  instanceNote
}: TopBarProps) {
  const indicator = useEnvIndicator();
  const hasInstance = showInstanceIndicator && !!instanceName;

  return (
    <nav
      aria-label='Site header'
      className='relative flex h-13 items-center gap-4 border-b border-(--topbar-border) bg-(--topbar-bg) px-4'
    >
      {showEnvironmentIndicator && <EnvStripe env={indicator.env} hidden={indicator.hidden} />}

      <BreadcrumbSlot />

      {/* Figma "Site header": instance context, then 16 px, then the Docs/Support buttons. */}
      <div className='flex shrink-0 items-center gap-4'>
        {hasInstance && (
          <div data-testid='instance-indicator-section'>
            <InstanceIndicator name={instanceName} note={instanceNote} />
          </div>
        )}
        {showEnvironmentIndicator && (
          <EnvPill env={indicator.env} label={indicator.label} onToggle={indicator.toggle} />
        )}
        {actionButtons?.map((button, idx) => {
          const Wrapper = button.wrapper || React.Fragment;
          return (
            <Wrapper key={idx}>
              <ActionButton {...button} />
            </Wrapper>
          );
        })}
        {trailingContent}
      </div>
    </nav>
  );
}
