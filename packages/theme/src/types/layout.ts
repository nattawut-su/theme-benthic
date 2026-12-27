import type { BenthicRouter } from '../routing/types';
import type React from 'react';
import type { Dispatch, HTMLAttributeAnchorTarget, ReactNode, SetStateAction } from 'react';
import type { MantineThemeOverride } from '@mantine/core';
import type { NotificationsProps } from '@mantine/notifications';
import type { SpotlightActionData, SpotlightActionGroupData } from '@mantine/spotlight';

export interface ChildContainerProps {
  children: ReactNode;
}

/** Built-in OKLCH color presets supported by Benthic. */
export type ThemePreset = 'benthic' | 'teal' | 'indigo' | 'green' | 'orange' | 'pink';

/** Mantine color scheme selection. */
export type ColorScheme = 'light' | 'dark' | 'auto';

/** Navigation shell menu modes selectable in `AppConfig` or `defaultConfig`. */
export type MenuMode = 'static' | 'overlay' | 'slim' | 'slim-plus' | 'horizontal' | 'inline';

export type SidebarVariant = 'full' | 'slim' | 'slim-plus';
export type HorizontalMenuVariant = 'horizontal' | 'inline';

/** Topbar visual style (`brand` uses preset accent color; `surface` uses neutral card background). */
export type TopbarStyle = 'brand' | 'surface';

/** Mantine default border radius token. */
export type BenthicRadius = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Transient (non-persisted) UI state for navigation drawers and configurator visibility. */
export type LayoutState = {
  staticMenuDesktopInactive: boolean;
  overlayMenuActive: boolean;
  mobileMenuOpened: boolean;
  configSidebarVisible: boolean;
};

/** Serializable theme and layout preferences persisted via `configStorage` or `localStorage`. */
export type LayoutConfig = {
  /** Active navigation layout mode. @default 'static' */
  menuMode: MenuMode;
  /** Active color scheme (`light`, `dark`, or `auto`). @default 'light' */
  colorScheme: ColorScheme;
  /** Active OKLCH color preset. @default 'benthic' */
  theme: ThemePreset;
  /** Topbar appearance (`brand` or `surface`). @default 'brand' */
  topbarStyle: TopbarStyle;
  /** Base UI scale in pixels (clamped to `12`–`16`). @default 14 */
  scale: number;
  /** Default Mantine border radius token. @default 'md' */
  radius: BenthicRadius;
};

export type LayoutConfigKey = keyof LayoutConfig;
export type LockedLayoutConfig = Record<LayoutConfigKey, boolean>;

/**
 * Controls which `LayoutConfig` fields are locked against user edits and stored overrides.
 * - `true`: locks all 6 fields, skips `configStorage`/`localStorage`, and hides configurator controls.
 * - `Partial<LockedLayoutConfig>`: locks only the specified fields (e.g. `{ theme: true, topbarStyle: true }`).
 */
export type ConfigLockedOption = boolean | Partial<LockedLayoutConfig>;

/**
 * Persistence timing mode for `LayoutConfig` updates.
 * - `'auto'` (default): persists on every change using a serial coalescing queue.
 * - `'manual'`: previews changes live and persists only when `saveLayoutConfig()` or **Save Changes** is clicked.
 */
export type ConfigSaveMode = 'auto' | 'manual';

/** Operation type reported to `onStorageError`. */
export type ConfigStorageOperation = 'load' | 'save' | 'remove';

/**
 * Pluggable persistence adapter (sync or async) for storing `LayoutConfig` in a backend API, database, or custom storage.
 */
export interface BenthicConfigStorage {
  /**
   * Load persisted config on mount, when `storageKey` changes, or on `reloadLayoutConfig()`.
   * Return `null` or `undefined` when no saved preferences exist yet.
   */
  load: () =>
    | Partial<LayoutConfig>
    | null
    | undefined
    | Promise<Partial<LayoutConfig> | null | undefined>;
  /**
   * Persist the full `LayoutConfig` payload. Rejecting/throwing triggers `onStorageError(error, 'save')`.
   */
  save: (config: LayoutConfig) => void | Promise<void>;
  /**
   * Optional reset handler invoked by `resetLayoutConfig()`.
   * If omitted, `resetLayoutConfig()` falls back to `save(defaultConfig)`.
   */
  remove?: (defaultConfig: LayoutConfig) => void | Promise<void>;
}

/** Value exposed by `useLayout()` and `LayoutContext`. */
export interface LayoutContextProps {
  /** Effective current layout configuration (includes live draft edits in `manual` mode). */
  layoutConfig: LayoutConfig;
  /** Update layout configuration. Locked fields are automatically preserved. */
  setLayoutConfig: Dispatch<SetStateAction<LayoutConfig>>;
  /**
   * Reset preferences back to `defaultConfig` via `configStorage.remove` (or `save` fallback).
   * Resolves to `true` on success and `false` if storage fails (pessimistic: keeps UI unchanged on error).
   */
  resetLayoutConfig: () => Promise<boolean>;
  /**
   * Persist the current `layoutConfig` through `configStorage.save`.
   * Resolves to `true` on success and `false` on failure.
   */
  saveLayoutConfig: () => Promise<boolean>;
  /** Revert unsaved draft edits (including Mantine `colorScheme`) back to the last committed config. */
  discardLayoutConfig: () => void;
  /** Re-fetch configuration from `configStorage.load()` (useful right after user login/switch). */
  reloadLayoutConfig: () => Promise<LayoutConfig>;
  /** Active persistence timing mode (`'auto'` or `'manual'`). */
  configSaveMode: ConfigSaveMode;
  /** Per-field lock status resolved from `BenthicProviderProps.configLocked`. */
  lockedConfig: Readonly<LockedLayoutConfig>;
  /** `true` when all 6 `LayoutConfig` fields are locked. */
  isConfigFullyLocked: boolean;
  /** `true` when `layoutConfig` differs from the last committed config. */
  hasUnsavedConfig: boolean;
  /** `true` while an async `configStorage.load()` is in flight. */
  isConfigLoading: boolean;
  /** `true` while an async `save` or `reset` operation is in flight. */
  isConfigSaving: boolean;
  /** Last error thrown/rejected by `configStorage`, or `null` when healthy. */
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
  /** When `true`, hides shell-only options (`Menu Type` and `Topbar Style`), suitable for full-page auth/landing routes. @default false */
  simple?: boolean;
}

export interface AppTopbarProps {
  /** Brand display name rendered in the topbar. @default 'BENTHIC' */
  brandName?: string;
  /** Optional custom logo element rendered next to `brandName`. */
  brandLogo?: ReactNode;
  /** Optional custom action buttons rendered before the color-scheme toggle. */
  topbarActions?: ReactNode;
  /** Optional user profile / account menu element rendered in the topbar. */
  userMenu?: ReactNode;
  /** Internal slot used by `Layout` when `menuMode === 'inline'`. */
  inlineMenu?: ReactNode;
  /** Show the Spotlight (`Ctrl+K`) trigger button. @default true */
  enableSpotlight?: boolean;
  /** Show the Light/Dark quick toggle button (also automatically hidden when `colorScheme` is locked). @default true */
  showColorSchemeToggle?: boolean;
  /** Show the Theme Configurator gear button (also automatically hidden when fully locked). @default true */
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
  /** Internal route path navigated via `BenthicRouter`. */
  to?: string;
  /** External URL opened via standard anchor navigation. */
  url?: string;
  target?: HTMLAttributeAnchorTarget;
  seperator?: boolean;
}

/** Navigation item definition accepted by `Layout` (`menuModel`), `AppSidebar`, `AppHorizontalMenu`, and `AppSpotlight`. */
export interface AppMenuItem extends MenuModel {
  items?: AppMenuItem[];
  /** Optional badge label rendered next to the menu item (e.g. `'NEW'`, `'UPDATED'`). */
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

/** Props for the Benthic `<Layout />` shell component. */
export interface LayoutProps {
  children: ReactNode;
  /** Navigation tree rendered in sidebar / horizontal / inline menus and indexed in Spotlight. */
  menuModel?: AppMenuItem[];
  /** Brand display name shown in the topbar and default footer. @default 'BENTHIC' */
  brandName?: string;
  /** Optional custom logo element rendered in the topbar. */
  brandLogo?: ReactNode;
  /** Custom footer node replacing the default `<AppFooter />`. */
  footer?: ReactNode;
  /** Custom action buttons inserted into the topbar. */
  topbarActions?: ReactNode;
  /** Custom user account menu inserted into the topbar. */
  userMenu?: ReactNode;
  /** Enable built-in `Ctrl+K` / `/` Command Spotlight. @default true */
  enableSpotlight?: boolean;
  /** Extra Spotlight actions or groups appended to menu and theme actions. */
  spotlightActions?: (SpotlightActionData | SpotlightActionGroupData)[];
  /** Show the Theme Configurator button and `<AppConfig />` drawer (also hides Spotlight config actions when `false`). @default true */
  showConfigButton?: boolean;
  /** Show the color scheme toggle in topbar and Spotlight. @default true */
  showColorSchemeToggle?: boolean;
}

/** Props for `<BenthicProvider />` (and `@nattawut-su/theme-benthic/next` with `router` omitted). */
export interface BenthicProviderProps {
  /** CSP nonce for Mantine style tags, fixed for the lifetime of the document. */
  nonce?: string;
  /** Optional SPA router adapter (pass React Router adapter in Vite; auto-wired by `@nattawut-su/theme-benthic/next`). */
  router?: BenthicRouter;
  children: ReactNode;
  /** Initial / fallback layout configuration (also serves as the enforced config for any locked fields). */
  defaultConfig?: Partial<LayoutConfig>;
  /**
   * Storage key for default `localStorage` persistence, and reload identity key for custom `configStorage`
   * (changing `storageKey`, e.g. `user-${userId}`, triggers a fresh `configStorage.load()`).
   * @default 'benthic-layout-config'
   */
  storageKey?: string;
  /**
   * Custom persistence adapter for `LayoutConfig`:
   * - `undefined` (default): uses `window.localStorage` under `storageKey`.
   * - `null`: disables all `localStorage` reads/writes (in-memory only).
   * - `BenthicConfigStorage`: uses custom sync/async `load`, `save`, and optional `remove`.
   */
  configStorage?: BenthicConfigStorage | null;
  /** Controls whether changes persist immediately (`'auto'`) or only on Save (`'manual'`). @default 'auto' */
  configSaveMode?: ConfigSaveMode;
  /** Lock all config fields (`true`) or specific fields (`{ theme: true, topbarStyle: true }`) to `defaultConfig`. */
  configLocked?: ConfigLockedOption;
  /** Fired only after a configuration save succeeds (never on initial load, draft edit, or save failure). */
  onConfigChange?: (config: LayoutConfig) => void;
  /** Fired only after `resetLayoutConfig()` succeeds. */
  onConfigReset?: (config: LayoutConfig) => void;
  /** Fired whenever `configStorage` throws or rejects during `'load'`, `'save'`, or `'remove'`. */
  onStorageError?: (error: unknown, operation: ConfigStorageOperation) => void;
  /** Props forwarded to Mantine `<Notifications />`. */
  notificationsProps?: NotificationsProps;
  /** Additional Mantine v10 theme overrides merged into `createBenthicTheme()`. */
  themeOverrides?: MantineThemeOverride;
}
