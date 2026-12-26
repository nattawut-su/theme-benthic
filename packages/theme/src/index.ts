export type { BenthicLinkProps, BenthicRouter } from './routing/types';
export { useRouting } from './routing/RoutingContext';

// Layout Shell & Providers
export { default as Layout } from './layout/layout';
export { default as AppTopbar } from './layout/AppTopbar';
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
  BenthicProviderProps,
  BenthicRadius,
  ChildContainerProps,
  ColorScheme,
  CommandProps,
  LayoutConfig,
  LayoutContextProps,
  LayoutProps,
  LayoutState,
  MenuContextProps,
  MenuMode,
  MenuModel,
  ThemePreset,
  TopbarStyle,
} from './types/layout';

// Data Grid
export {
  DataGrid,
  createDataGridColumnHelper,
  dataGridFeatures,
  type DataGridBulkActionsContext,
  type DataGridColumnDef,
  type DataGridColumnMeta,
  type DataGridDensity,
  type DataGridFeatures,
  type DataGridFilterOption,
  type DataGridFilterRowMode,
  type DataGridLabels,
  type DataGridProps,
  type DataGridRow,
  type DataGridSelectionMode,
  type DataGridTable,
} from './components/data-grid';
export {
  createColumnHelper,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';

// Direct Mantine v10 API Re-exports
export * from '@mantine/core';
export {
  Notifications,
  notifications,
  showNotification,
  hideNotification,
  updateNotification,
  cleanNotifications,
  cleanNotificationsQueue,
  type NotificationData,
  type NotificationsProps,
} from '@mantine/notifications';
export {
  ModalsProvider,
  modals,
  openModal,
  openConfirmModal,
  openContextModal,
  closeModal,
  closeAllModals,
  useModals,
} from '@mantine/modals';
export {
  Spotlight,
  spotlight,
  createSpotlight,
  type SpotlightProps,
  type SpotlightActionData,
  type SpotlightActionGroupData,
} from '@mantine/spotlight';
