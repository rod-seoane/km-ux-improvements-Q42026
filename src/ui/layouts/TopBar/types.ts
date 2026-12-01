import React from 'react';

export interface TopBarActionButton {
  icon: React.ReactNode;
  onClick?: () => void;
  ariaLabel: string;
  tooltipContent: string;
  /** Unread count rendered as a badge on the button (Figma "Counter"). Hidden when 0. */
  badge?: number;
  /** Held-down state for a button that toggles something. Also sets aria-pressed,
   * so leave unset on buttons that are not toggles. */
  isActive?: boolean;
  wrapper?: React.ComponentType<{ children: React.ReactNode }>;
}

export interface TopBarProps {
  trailingContent?: React.ReactNode;
  showEnvironmentIndicator?: boolean;
  actionButtons?: TopBarActionButton[];
  showInstanceIndicator?: boolean;
  instanceName?: string;
  /** Replaces the instance tooltip's change-instance hint (see InstanceIndicator). */
  instanceNote?: string;
}
