import { cn } from '@@/lib/utils';
import { ReactNode } from 'react';

interface PageLayoutContentProps {
  children: ReactNode;
  className?: string;
}

function PageLayoutContent({ children, className }: PageLayoutContentProps) {
  return <div className={cn('min-w-0', className)}>{children}</div>;
}

export { PageLayoutContent };
