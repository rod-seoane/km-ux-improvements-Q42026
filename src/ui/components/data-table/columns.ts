import type { ReactNode } from 'react';

import type { RowData } from '@tanstack/react-table';

export type ActionItem = {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
  destructive?: boolean;
  disabled?: boolean;
};

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    defaultHidden?: boolean;
    actions?: (row: TData) => ActionItem[];
    /**
     * How `meta.actions` should render.
     * - `'menu'` (default): a single DotsThree button that opens a
     *   DropdownMenu of the actions. Best when there are 3+ actions or when
     *   row real-estate is tight.
     * - `'inline'`: each action renders as its own small icon button beside
     *   the others. Best when there are 1–2 actions and they're recognisable
     *   from their icons (Edit / Delete being the canonical pair).
     */
    actionsLayout?: 'menu' | 'inline';
    skeletonWidth?: string | number;
    /** Horizontal alignment for the column's header and body cells. Per the
     * design spec, numeric columns should be right-aligned. */
    align?: 'left' | 'right' | 'center';
    // Preserve free-form meta keys for consumers using their own conventions.
    [key: string]: unknown;
  }
}

export type { ColumnDef } from '@tanstack/react-table';
