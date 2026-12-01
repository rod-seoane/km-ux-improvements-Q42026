import { cn } from '@@/lib/utils';
import { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useBreadcrumbSlot } from '@@/ui/layouts/TopBar/BreadcrumbSlot';

interface MetadataItem {
  label: string;
  value: string;
}

type PageLayoutTheme = 'cxportal' | 'cxcentral' | 'cases';

const themeTitleColor: Record<PageLayoutTheme, string> = {
  cxportal: 'text-page-title',
  cxcentral: 'text-page-title',
  cases: 'text-page-title'
};

interface PageLayoutHeaderProps {
  /**
   * Trail — see `PageLayout.Breadcrumb`. Shown in the Site header when one exists, otherwise inline above the title.
   */
  breadcrumbs?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  chip?: ReactNode;
  actions?: ReactNode;
  metadata?: MetadataItem[];
  className?: string;
  theme?: PageLayoutTheme;
  /** Let a long title wrap onto several lines instead of truncating. Off by default. */
  wrapTitle?: boolean;
}

/**
 * Unified page header for all modules (Figma "Open Page Title", mock 6742:105185).
 *
 * Optional inline breadcrumb trail (16 px above; moved to the Site header when one is present), then the 28/34 title with chip and the
 * subtitle reading 12 px below it (the line boxes supply the space) on the left; the action controls sit on the right and the
 * whole row is bottom-aligned, so the last line of the title block and the bottom
 * of the controls share one baseline (Figma "Page Title": align-items flex-end).
 * Laid directly on the shell surface, at the top of a PageLayout above the Body.
 */
function PageLayoutHeader({
  breadcrumbs,
  title,
  subtitle,
  chip,
  actions,
  metadata,
  className,
  theme = 'cxportal',
  wrapTitle = false
}: PageLayoutHeaderProps) {
  const { hasSlot, element } = useBreadcrumbSlot();
  // Under a Site header the trail lives there; before that lazy-loaded header has mounted we render
  // nothing (rather than inline) so crumbs never flash in the page and then jump. Without a Site
  // header (Storybook, tests, standalone routes) the trail stays inline.
  const portaled = breadcrumbs && element ? createPortal(breadcrumbs, element) : null;
  const inlineBreadcrumbs = hasSlot ? null : breadcrumbs;

  return (
    <header className={cn('flex w-full flex-col gap-4 px-4', className)}>
      {portaled}
      {inlineBreadcrumbs}
      <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-0'>
        <div className='flex min-w-0 flex-col gap-0'>
          {/* 12 px between the title and its chip (Figma 6603:96443). */}
          <div className='flex min-w-0 items-center gap-3'>
            <h1
              className={cn(
                'text-h2 font-normal my-0!',
                wrapTitle ? 'break-words' : 'truncate',
                themeTitleColor[theme]
              )}
            >
              {title}
            </h1>
            {chip}
          </div>
          {subtitle && (
            <p data-slot='subtitle' className='text-sm text-neutral-400'>
              {subtitle}
            </p>
          )}
        </div>
        <div className='flex flex-shrink-0 items-center gap-4 self-end'>
          {metadata && metadata.length > 0 && (
            <div data-slot='metadata' className='flex items-center divide-x divide-neutral-100'>
              {metadata.map(({ label, value }) => (
                <div key={label} className='flex flex-col gap-0.5 px-4 first:pl-0'>
                  <span className='text-caption-read text-neutral-300'>{label}:</span>
                  <span className='text-sm text-neutral-400'>{value}</span>
                </div>
              ))}
            </div>
          )}
          {actions}
        </div>
      </div>
    </header>
  );
}

export { PageLayoutHeader };
export type { PageLayoutHeaderProps, MetadataItem };
