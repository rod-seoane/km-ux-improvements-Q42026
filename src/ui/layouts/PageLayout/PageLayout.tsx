import { cn } from '@@/lib/utils';
import { HTMLAttributes, ReactNode } from 'react';
import { PageLayoutHeader } from '@@/ui/layouts/PageLayout/PageLayoutHeader';
import { PageLayoutBreadcrumb } from '@@/ui/layouts/PageLayout/PageLayoutBreadcrumb';
import { PageLayoutBody } from '@@/ui/layouts/PageLayout/PageLayoutBody';
import { PageLayoutContent } from '@@/ui/layouts/PageLayout/PageLayoutContent';
import { PageLayoutLeftPanel } from '@@/ui/layouts/PageLayout/PageLayoutLeftPanel';
import { PageLayoutRightPanel } from '@@/ui/layouts/PageLayout/PageLayoutRightPanel';

interface PageLayoutProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
}

/**
 * Root layout wrapper providing consistent background and scroll behavior.
 *
 * Sits inside MainContent. Provides the gray background that all page content
 * renders on top of. Use with PageLayout.Header, PageLayout.Body, etc.
 */
function PageLayoutRoot({ children, className, ...rest }: PageLayoutProps) {
  return (
    <div className={cn('min-h-full bg-gray-100 flex flex-col', className)} {...rest}>
      {children}
    </div>
  );
}

const PageLayout = Object.assign(PageLayoutRoot, {
  Header: PageLayoutHeader,
  Breadcrumb: PageLayoutBreadcrumb,
  Body: PageLayoutBody,
  Content: PageLayoutContent,
  LeftPanel: PageLayoutLeftPanel,
  RightPanel: PageLayoutRightPanel
});

export { PageLayout };
