import type React from 'react';

export interface DropdownOption<T = unknown> {
  label: string;
  value: string;
  description?: React.ReactNode;
  disabled?: boolean;
  data?: T;
}

export interface DropdownTriggerContext {
  open: boolean;
  selectedCount: number;
  disabled: boolean;
  defaultLabel: string;
}

export interface DropdownOptionState {
  selected: boolean;
  active: boolean;
}

interface DropdownBaseProps {
  options: DropdownOption[];
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  noResultsMessage?: string;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  size?: 'regular' | 'small';
  icon?: React.ReactNode;
  label?: string;
  /** Set to false to disable virtualisation for large option lists. */
  virtual?: boolean;
  /**
   * Override the content rendered inside the trigger button. The Dropdown
   * still owns the button element (and its a11y attributes); this slot
   * replaces the default icon/label/caret content.
   */
  renderTrigger?: (ctx: DropdownTriggerContext) => React.ReactNode;
  /**
   * Override the content rendered inside each list item. The Dropdown still
   * owns the `<li role="option">` wrapper (and its a11y attributes); this
   * slot replaces the default checkbox/label/check-icon layout.
   */
  renderOption?: (option: DropdownOption, state: DropdownOptionState) => React.ReactNode;
  /** Extra classes merged onto the trigger button. */
  triggerClassName?: string;
  /**
   * Show a count pill (of selected items) in the trigger and keep the
   * `placeholder` as the trigger label instead of summarizing the selected
   * values. Intended for filter-style dropdowns where the trigger should keep
   * showing the field name (e.g. "Status") plus how many are selected.
   * Ignored when `renderTrigger` is provided.
   */
  showCount?: boolean;
  /**
   * Opt-in: render an active (primary-colored) trigger border while one or more
   * values are selected. Off by default so existing dropdowns are unchanged.
   */
  activeBorder?: boolean;
}

export interface SingleDropdownProps extends DropdownBaseProps {
  multiple?: false;
  variant?: 'list';
  value: string | null;
  onChange: (value: string) => void;
}

export interface MultiListDropdownProps extends DropdownBaseProps {
  multiple: true;
  variant?: 'list';
  value: string[];
  onChange: (value: string[]) => void;
}

export interface CheckboxDropdownProps extends DropdownBaseProps {
  variant: 'checkbox';
  multiple?: true;
  value: string[];
  onChange: (value: string[]) => void;
}

export type DropdownProps = SingleDropdownProps | MultiListDropdownProps | CheckboxDropdownProps;
