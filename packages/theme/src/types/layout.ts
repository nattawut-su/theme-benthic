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

export type LayoutConfigKey = keyof LayoutConfig;
export type LockedLayoutConfig = Record<LayoutConfigKey, boolean>;
export type ConfigLockedOption = boolean | Partial<LockedLayoutConfig>;
export type ConfigSaveMode = 'auto' | 'manual';
export type ConfigStorageOperation = 'load' | 'save' | 'remove';

export interface BenthicConfigStorage {
  load: () =>
    | Partial<LayoutConfig>
    | null
    | undefined
    | Promise<Partial<LayoutConfig> | null | undefined>;
  save: (config: LayoutConfig) => void | Promise<void>;
  remove?: (defaultConfig: LayoutConfig) => void | Promise<void>;
}

export interface LayoutContextProps {
  layoutConfig: LayoutConfig;
  setLayoutConfig: Dispatch<SetStateAction<LayoutConfig>>;
  resetLayoutConfig: () => Promise<boolean>;
  saveLayoutConfig: () => Promise<boolean>;
  discardLayoutConfig: () => void;
  reloadLayoutConfig: () => Promise<LayoutConfig>;
  configSaveMode: ConfigSaveMode;
  lockedConfig: Readonly<LockedLayoutConfig>;
  isConfigFullyLocked: boolean;
  hasUnsavedConfig: boolean;
  isConfigLoading: boolean;
  isConfigSaving: boolean;
  configError: unknown;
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
  badge?: string;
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
  configStorage?: BenthicConfigStorage | null;
  configSaveMode?: ConfigSaveMode;
  configLocked?: ConfigLockedOption;
  onConfigChange?: (config: LayoutConfig) => void;
  onConfigReset?: (config: LayoutConfig) => void;
  onStorageError?: (error: unknown, operation: ConfigStorageOperation) => void;
  notificationsProps?: NotificationsProps;
  themeOverrides?: MantineThemeOverride;
}
