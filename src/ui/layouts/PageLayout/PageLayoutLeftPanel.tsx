import { cn } from '@@/lib/utils';
import { ReactNode } from 'react';

interface PageLayoutLeftPanelProps {
  children: ReactNode;
  className?: string;
}

function PageLayoutLeftPanel({ children, className }: PageLayoutLeftPanelProps) {
  return <aside className={cn('max-w-[240px]', className)}>{children}</aside>;
}

export { PageLayoutLeftPanel };
