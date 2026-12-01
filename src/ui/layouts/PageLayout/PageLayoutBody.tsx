import { cn } from '@@/lib/utils';
import { ReactNode, Children, isValidElement } from 'react';
import { PageLayoutLeftPanel } from '@@/ui/layouts/PageLayout/PageLayoutLeftPanel';
import { PageLayoutContent } from '@@/ui/layouts/PageLayout/PageLayoutContent';
import { PageLayoutRightPanel } from '@@/ui/layouts/PageLayout/PageLayoutRightPanel';

interface PageLayoutBodyProps {
  children: ReactNode;
  className?: string;
}

const COL_SPAN_MAP: Record<number, string> = {
  7: 'col-span-7',
  9: 'col-span-9',
  10: 'col-span-10',
  12: 'col-span-12'
};

/**
 * 12-column grid container for the page content area with optional side panels.
 *
 * Assigns column spans based on which children are present:
 * - LeftPanel: 2 columns (max 240px)
 * - RightPanel: 3 columns (fixed)
 * - Content: fills remaining columns
 */
function PageLayoutBody({ children, className }: PageLayoutBodyProps) {
  const childArray = Children.toArray(children);
  const hasLeft = childArray.some((child) => isValidElement(child) && child.type === PageLayoutLeftPanel);
  const hasRight = childArray.some((child) => isValidElement(child) && child.type === PageLayoutRightPanel);

  const contentSpan = 12 - (hasLeft ? 2 : 0) - (hasRight ? 3 : 0);

  return (
    <div className={cn('grid grid-cols-12 grid-rows-[1fr] gap-4 flex-1 min-h-0 p-4', className)}>
      {Children.map(children, (child) => {
        if (!isValidElement(child)) return child;
        if (child.type === PageLayoutLeftPanel) return <div className='col-span-2'>{child}</div>;
        if (child.type === PageLayoutRightPanel) return <div className='col-span-3'>{child}</div>;
        if (child.type === PageLayoutContent)
          return <div className={cn(COL_SPAN_MAP[contentSpan], 'min-w-0 min-h-0')}>{child}</div>;
        return child;
      })}
    </div>
  );
}

export { PageLayoutBody };
