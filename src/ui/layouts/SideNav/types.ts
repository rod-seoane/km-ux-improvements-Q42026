export type SideNavTheme = 'cxcentral' | 'cxportal' | 'cases';

export interface NavSubItem {
  label: string;
  path: string;
  /**
   * Extra routes this item owns, for pages whose URL sits beside `path` rather
   * than beneath it.
   *
   * Nested routes already match, so this is only needed for siblings — e.g. the
   * admin permissions page lives at /access-management/permissions but belongs
   * to the Roles item at /access-management/roles.
   */
  matchPaths?: string[];
  /** Internal-only (Pronetx staff) page: shows the INTERNAL badge under the label. */
  internal?: boolean;
}

export interface NavItem {
  icon: React.ReactElement<{ className?: string }> | undefined;
  label: string;
  /** Muted context shown before the label, e.g. "Home ›" on the admin shell's Admin row. */
  prefix?: string;
  path: string;
  subItems?: NavSubItem[];
  /** Internal-only (Pronetx staff) module: shows the INTERNAL badge under the label. */
  internal?: boolean;
}
