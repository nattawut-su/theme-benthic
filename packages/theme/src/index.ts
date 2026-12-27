export type { BenthicLinkProps, BenthicRouter } from './routing/types';
export { useRouting } from './routing/RoutingContext';

// Layout Shell & Providers
export { default as Layout } from './layout/layout';
export { default as AppTopbar } from './layout/AppTopbar';
export {
  default as AppHorizontalMenu,
  type AppHorizontalMenuProps,
} from './layout/AppHorizontalMenu';
export { default as AppSidebar, type AppSidebarProps } from './layout/AppSidebar';
export { default as AppMenu, type AppMenuProps } from './layout/AppMenu';
export { default as AppMenuitem } from './layout/AppMenuitem';
export { default as AppFooter, type AppFooterProps } from './layout/AppFooter';
export { default as AppConfig } from './layout/AppConfig';
export { default as AppSpotlight, type AppSpotlightProps } from './layout/AppSpotlight';
export {
  BenthicProvider,
  LayoutContext,
  LayoutProvider,
  useLayout,
} from './layout/context/layoutcontext';
export { MenuContext, MenuProvider } from './layout/context/menucontext';

// Config Persistence & Locking Helpers
export {
  DEFAULT_STORAGE_KEY,
  applyLockedConfig,
  areLayoutConfigsEqual,
  createLocalStorageConfigStorage,
  isFullyLockedConfig,
  normalizeLayoutConfig,
  resolveLockedConfig,
} from './config/storage';

// Theme Presets & Utilities
export {
  BENTHIC_COLOR_TUPLE,
  BENTHIC_THEME_PRESETS,
  DEFAULT_LAYOUT_CONFIG,
  createBenthicTheme,
  type CreateBenthicThemeOptions,
  type ThemePresetMeta,
} from './theme/presets';
export { cn } from './lib/utils';

// Types
export type {
  AppConfigProps,
  AppMenuItem,
  AppMenuItemProps,
  AppTopbarProps,
  BenthicConfigStorage,
  BenthicProviderProps,
  BenthicRadius,
  ChildContainerProps,
  ColorScheme,
  CommandProps,
  ConfigLockedOption,
  ConfigSaveMode,
  ConfigStorageOperation,
  HorizontalMenuVariant,
  LayoutConfig,
  LayoutConfigKey,
  LayoutContextProps,
  LayoutProps,
  LayoutState,
  LockedLayoutConfig,
  MenuContextProps,
  MenuMode,
  MenuModel,
  SidebarVariant,
  ThemePreset,
  TopbarStyle,
} from './types/layout';
