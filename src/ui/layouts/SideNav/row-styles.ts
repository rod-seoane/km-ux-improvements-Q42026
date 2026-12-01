import { cva } from 'class-variance-authority';

/**
 * The one row chrome every side-nav entry shares (Figma "Menu Item Row",
 * mock 6742:105185 › Sidebar): a 220×33 pill, 8px radius, 12/20 Roboto,
 * ink text, action-tint fill with a 0.5px action stroke when active.
 *
 * Collapsed sidebars shrink the pill to an icon-only square so the same
 * variants serve both widths.
 */
export const sideNavRow = cva(
  'group relative flex gap-[10px] rounded-md text-sm leading-5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2',
  {
    variants: {
      // Rows carrying the INTERNAL badge stack it under the label: 54 px with 10 px top/bottom
      // padding, top-aligned so the icon and chevron sit on the label line (Figma 6112:98131,
      // PRDENG-3825). The height is fixed, like the default row, so the active state's 0.5 px
      // border can't grow the row and shift the nav. Collapsed rows are icon-only and stay square.
      height: {
        default: 'h-[33px] items-center',
        tall: 'h-[54px] items-start py-[10px]'
      },
      layout: {
        expanded: 'ml-[10px] w-[220px] pl-[10px] pr-[7px]',
        // Sub-items keep the parent's right edge (x 230): the DS frame's 205 px pill ran
        // into the sidebar edge (Matt, 2026-09-17; being fixed in the DS too).
        nested: 'ml-[35px] w-[195px] px-2',
        collapsed: 'mx-auto w-[33px] justify-center px-0'
      },
      state: {
        // Rows render as <a>, which normalize.css gives a transparent
        // background — hence the important modifier on the hover background.
        default:
          'font-normal text-(--sidenav-text-default) hover:bg-(--sidenav-bg-hover)! hover:text-(--sidenav-text-hover) hover:shadow-(--sidenav-row-shadow)',
        active:
          'bg-(--sidenav-bg-active)! text-(--sidenav-text-active) font-semibold tracking-[0.24px] border-[0.5px] [border-color:var(--sidenav-border-active)] shadow-(--sidenav-row-shadow)',
        // Parent of the active sub-item: bold label, no fill (Figma "DFC" row).
        subitemActive:
          'text-(--sidenav-text-default) font-semibold tracking-[0.24px] hover:bg-(--sidenav-bg-hover)! hover:shadow-(--sidenav-row-shadow)'
      }
    },
    defaultVariants: {
      height: 'default',
      layout: 'expanded',
      state: 'default'
    }
  }
);

/** Icon glyphs inside a row are 13px in Figma; Phosphor glyphs fill ~80% of their box, so 18 renders as ~14 (bug bash 2026-09-18). */
export const SIDENAV_ICON_SIZE = 18;
