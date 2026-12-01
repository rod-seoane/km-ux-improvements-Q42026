import type { Header } from '@tanstack/react-table';

import { cn } from '@@/lib/utils';

type DataTableResizeHandleProps<TData> = {
  header: Header<TData, unknown>;
};

/**
 * Drag strip on a header's right edge. Mouse/touch only — no keyboard resizing.
 * Double-click restores the column's declared `size`.
 */
export function DataTableResizeHandle<TData>({ header }: DataTableResizeHandleProps<TData>) {
  const resizeHandler = header.getResizeHandler();
  return (
    <div
      role='separator'
      aria-orientation='vertical'
      onMouseDown={resizeHandler}
      onTouchStart={resizeHandler}
      onDoubleClick={() => header.column.resetSize()}
      className={cn(
        'absolute top-0 right-0 z-10 h-full w-1.5 cursor-col-resize touch-none select-none',
        'after:absolute after:inset-y-2 after:right-0 after:w-px hover:after:bg-neutral-300',
        header.column.getIsResizing() && 'after:bg-action-primary'
      )}
    />
  );
}
