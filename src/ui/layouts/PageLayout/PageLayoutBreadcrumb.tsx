import { Link } from 'react-router-dom';
import { CaretRightIcon, HouseIcon } from '@phosphor-icons/react';
import { cn } from '@@/lib/utils';

export interface PageBreadcrumbItem {
  /** Label text. The last item is the current page. */
  label: string;
  /** Destination for ancestor items. Omit on the current page. */
  href?: string;
}

interface PageLayoutBreadcrumbProps {
  /** Ancestor + current page trail, root first. */
  items: PageBreadcrumbItem[];
  /** Destination for the leading Home icon. */
  homeHref: string;
  className?: string;
}

const crumbClass = 'p-0.5 text-sm leading-5 truncate max-w-64 text-action-primary';

/**
 * Trail above the page title (Figma "Breadcrumb", mock 6742:105185 › Open Page Title):
 * 14 px house icon, then 12/20 action-coloured labels separated by action carets; the current
 * page is semibold. Labels can be user-entered (DFC entity and role names), so each one
 * truncates with its full text in `title`, and the trail shrinks instead of overflowing.
 */
function PageLayoutBreadcrumb({ items, homeHref, className }: PageLayoutBreadcrumbProps) {
  return (
    <nav aria-label='Breadcrumb' className={cn('min-w-0', className)}>
      <ol className='flex min-w-0 items-center gap-1'>
        <li className='flex shrink-0 items-center gap-1'>
          <Link to={homeHref} aria-label='Home' className='flex items-center text-action-primary'>
            <HouseIcon size={18} weight='light' aria-hidden='true' />
          </Link>
          <CaretRightIcon size={14} weight='regular' className='text-action-primary' aria-hidden='true' />
        </li>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className='flex min-w-0 items-center gap-1'>
              {isCurrent || !item.href ? (
                <span
                  aria-current={isCurrent ? 'page' : undefined}
                  title={item.label}
                  className={cn(crumbClass, isCurrent && 'font-semibold')}
                >
                  {item.label}
                </span>
              ) : (
                <Link to={item.href} title={item.label} className={cn(crumbClass, 'hover:underline')}>
                  {item.label}
                </Link>
              )}
              {!isCurrent && (
                <CaretRightIcon
                  size={14}
                  weight='regular'
                  className='shrink-0 text-action-primary'
                  aria-hidden='true'
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export { PageLayoutBreadcrumb };
export type { PageLayoutBreadcrumbProps };
