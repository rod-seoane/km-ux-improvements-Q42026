import { cn } from '@@/lib/utils';
import { ReactNode } from 'react';

interface PageLayoutRightPanelProps {
  children: ReactNode;
  className?: string;
}

function PageLayoutRightPanel({ children, className }: PageLayoutRightPanelProps) {
  return <aside className={cn(className)}>{children}</aside>;
}

export { PageLayoutRightPanel };
