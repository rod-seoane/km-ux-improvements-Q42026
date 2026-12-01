import { Link } from 'react-router-dom';
import { CaylentLogoDark } from '@@/icons';

export interface SideNavBrandProps {
  /** Ink part of the wordmark, e.g. "Cx". */
  prefix: string;
  /** Action-coloured part of the wordmark, e.g. "PORTAL". */
  highlight: string;
  /** Where the wordmark links to. Defaults to the app root. */
  href?: string;
}

/**
 * Product wordmark at the top of the side nav (Figma mock 6742:105185 › Sidebar › Header):
 * "CxPORTAL" over the "A CAYLENT PRODUCT" strap.
 */
export function SideNavBrand({ prefix, highlight, href = '/' }: SideNavBrandProps) {
  return (
    <Link
      to={href}
      aria-label={`${prefix}${highlight} home`}
      className='flex flex-col gap-3 pl-4 pt-[19px] text-(--sidenav-text-default)'
    >
      <span className='text-h4 font-medium leading-[26px] whitespace-nowrap'>
        {prefix}
        <span className='text-(--sidenav-primary-color)'>{highlight}</span>
      </span>
      {/* The strap's line box equals the cap height (7 px, the wordmark's height), so "A" and
          "PRODUCT" share the wordmark's top and baseline at every device scale instead of
          rounding one pixel higher on 1× screens. */}
      <span className='flex items-center gap-[5px] text-xs font-light leading-[7px] uppercase whitespace-nowrap'>
        A
        <CaylentLogoDark className='h-[7px] w-14' aria-hidden='true' />
        Product
      </span>
    </Link>
  );
}
