import type { BenthicRouter } from '../routing/types';
import type React from 'react';
import type { Dispatch, HTMLAttributeAnchorTarget, ReactNode, SetStateAction } from 'react';
import type { MantineThemeOverride } from '@mantine/core';
import type { NotificationsProps } from '@mantine/notifications';
import type { SpotlightActionData, SpotlightActionGroupData } from '@mantine/spotlight';

export interface ChildContainerProps {
  children: ReactNode;
}

export type ThemePreset = 'benthic' | 'teal' | 'indigo' | 'green' | 'orange' | 'pink';
export type ColorScheme = 'light' | 'dark' | 'auto';
export type MenuMode = 'static' | 'overlay' | 'slim' | 'slim-plus' | 'horizontal' | 'inline';
export type SidebarVariant = 'full' | 'slim' | 'slim-plus';
export type HorizontalMenuVariant = 'horizontal' | 'inline';
export type TopbarStyle = 'brand' | 'surface';
export type BenthicRadius = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type LayoutState = {
  staticMenuDesktopInactive: boolean;
  overlayMenuActive: boolean;
  mobileMenuOpened: boolean;
  configSidebarVisible: boolean;
};

export type LayoutConfig = {
  menuMode: MenuMode;
  colorScheme: ColorScheme;
  theme: ThemePreset;
  topbarStyle: TopbarStyle;
  scale: number;
  radius: BenthicRadius;
};

export interface LayoutContextProps {
  layoutConfig: LayoutConfig;
  setLayoutConfig: Dispatch<SetStateAction<LayoutConfig>>;
  resetLayoutConfig: () => void;
  layoutState: LayoutState;
  setLayoutState: Dispatch<SetStateAction<LayoutState>>;
  onMenuToggle: () => void;
  openConfigSidebar: () => void;
  closeConfigSidebar: () => void;
}

export interface MenuContextProps {
  activeMenu: string;
  setActiveMenu: Dispatch<SetStateAction<string>>;
}

export interface AppConfigProps {
  simple?: boolean;
}

export interface AppTopbarProps {
  brandName?: string;
  brandLogo?: ReactNode;
  topbarActions?: ReactNode;
  userMenu?: ReactNode;
  inlineMenu?: ReactNode;
  enableSpotlight?: boolean;
  showColorSchemeToggle?: boolean;
  showConfigButton?: boolean;
}

export type CommandProps = {
  originalEvent: React.MouseEvent<HTMLElement, MouseEvent>;
  item: AppMenuItem;
};

export interface MenuModel {
  label: string;
  icon?: ReactNode;
  items?: AppMenuItem[];
  to?: string;
  url?: string;
  target?: HTMLAttributeAnchorTarget;
  seperator?: boolean;
}

export interface AppMenuItem extends MenuModel {
  items?: AppMenuItem[];
  badge?: 'UPDATED' | 'NEW' | string;
  badgeColor?: string;
  class?: string;
  preventExact?: boolean;
  visible?: boolean;
  disabled?: boolean;
  replaceUrl?: boolean;
  command?: ({ originalEvent, item }: CommandProps) => void;
}

export interface AppMenuItemProps {
  item?: AppMenuItem;
  parentKey?: string;
  index?: number;
  root?: boolean;
  variant?: SidebarVariant;
  onNavigate?: () => void;
}

export interface LayoutProps {
  children: ReactNode;
  menuModel?: AppMenuItem[];
  brandName?: string;
  brandLogo?: ReactNode;
  footer?: ReactNode;
  topbarActions?: ReactNode;
  userMenu?: ReactNode;
  enableSpotlight?: boolean;
  spotlightActions?: (SpotlightActionData | SpotlightActionGroupData)[];
  showConfigButton?: boolean;
  showColorSchemeToggle?: boolean;
}

export interface BenthicProviderProps {
  router?: BenthicRouter;
  children: ReactNode;
  defaultConfig?: Partial<LayoutConfig>;
  storageKey?: string;
  notificationsProps?: NotificationsProps;
  themeOverrides?: MantineThemeOverride;
}
