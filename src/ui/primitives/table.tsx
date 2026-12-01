import * as React from 'react';

import { cn } from '../../lib/utils';

/**
 * Classes that pin the header row to the top of the table's scroll box while
 * the body rolls under it. An opaque background is part of it: rows pass behind the pinned row.
 */
const STICKY_HEADER =
  '[&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10 [&_thead]:bg-white [&_thead]:shadow-[0_1px_0_0_var(--color-border,#e5e5e5)]';

/**
 * The scroll container's classes when the header is pinned.
 *
 * The table scrolls inside its own box, at most the viewport's height less the
 * portal chrome above it, and the header pins to the top of that box. Pinning to
 * the page scroll instead would mean the box could not scroll sideways (a box
 * that scrolls on one axis is a scroll container on both, and would capture the
 * sticky header), so a table wider than its container would lose columns with
 * no way to reach them. Here a wide table still scrolls sideways and the header
 * stays in view while its rows scroll. `overflow-auto` also clips, so a rounded
 * border keeps its corners. The PDF export lifts the height cap for its capture
 * (`data-pdf-expand`), so a long table is captured whole.
 */
const STICKY_CONTAINER = 'overflow-auto max-h-[calc(100dvh-10rem)]';

function Table({
  className,
  parentClassname,
  containerRef,
  stickyHeader = false,
  ...props
}: React.ComponentProps<'table'> & {
  parentClassname?: string;
  containerRef?: React.Ref<HTMLDivElement>;
  /** Pin the header row while the rows scroll (see {@link STICKY_CONTAINER}). */
  stickyHeader?: boolean;
}) {
  return (
    <div
      ref={containerRef}
      data-slot='table-container'
      data-pdf-expand={stickyHeader ? '' : undefined}
      className={cn(
        'relative w-full scrollbar-custom',
        stickyHeader ? STICKY_CONTAINER : 'overflow-x-auto',
        parentClassname
      )}
    >
      <table
        data-slot='table'
        className={cn('w-full caption-bottom text-sm', stickyHeader && STICKY_HEADER, className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot='table-header' className={cn('[&_tr]:border-b', className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return <tbody data-slot='table-body' className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot='table-footer'
      className={cn('bg-muted/50 border-t font-medium [&>tr]:last:border-b-0', className)}
      {...props}
    />
  );
}

const TableRow = React.forwardRef<HTMLTableRowElement, React.ComponentProps<'tr'>>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    data-slot='table-row'
    className={cn('hover:bg-muted/50 data-[state=selected]:bg-muted transition-colors', className)}
    {...props}
  />
));
TableRow.displayName = 'TableRow';

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot='table-head'
      className={cn(
        'text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot='table-cell'
      className={cn(
        'p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        className
      )}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption data-slot='table-caption' className={cn('text-muted-foreground mt-4 text-sm', className)} {...props} />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };
