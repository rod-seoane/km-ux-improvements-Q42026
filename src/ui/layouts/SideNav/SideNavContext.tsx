import React from 'react';
import type { SideNavTheme } from '@@/ui/layouts/SideNav/types';

export interface SideNavContextValue {
  isExpanded: boolean;
  setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
  activePath: string;
  /** Path of the nav item that owns `activePath`, resolved most-specific-first by `resolveActiveItemPath`. */
  activeItemPath: string | null;
  selectedModulePath: string | null;
  setSelectedModulePath: (path: string | null) => void;
  onNavigate: (path: string) => void;
  resolveHref: (path: string) => string;
  theme: SideNavTheme;
  /** Sidebar mode: true = docked, false = drawer (auto-closes on navigation). */
  isDesktop: boolean;
}

const SideNavContext = React.createContext<SideNavContextValue | null>(null);

export const useSideNavContext = () => {
  const context = React.useContext(SideNavContext);
  if (!context) {
    throw new Error('useSideNavContext must be used within a SideNavProvider');
  }
  return context;
};

export const SideNavProvider: React.FC<{
  children: React.ReactNode;
  value: Omit<SideNavContextValue, 'resolveHref'> & { resolveHref?: (path: string) => string };
}> = ({ children, value }) => {
  const resolveHref = value.resolveHref ?? ((path: string) => path);

  return <SideNavContext.Provider value={{ ...value, resolveHref }}>{children}</SideNavContext.Provider>;
};
