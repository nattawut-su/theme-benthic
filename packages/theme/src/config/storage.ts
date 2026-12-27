import type {
  BenthicConfigStorage,
  BenthicRadius,
  ColorScheme,
  ConfigLockedOption,
  LayoutConfig,
  LayoutConfigKey,
  LockedLayoutConfig,
  MenuMode,
  ThemePreset,
  TopbarStyle,
} from '../types/layout';

/** Default `window.localStorage` key used by `createLocalStorageConfigStorage()`. */
export const DEFAULT_STORAGE_KEY = 'benthic-layout-config';

/** Default Benthic `LayoutConfig` values used when no overrides or stored config exist. */
export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  menuMode: 'static',
  colorScheme: 'light',
  theme: 'benthic',
  topbarStyle: 'brand',
  scale: 14,
  radius: 'md',
};

const VALID_MENU_MODES: ReadonlySet<MenuMode> = new Set([
  'static',
  'overlay',
  'slim',
  'slim-plus',
  'horizontal',
  'inline',
]);

const VALID_COLOR_SCHEMES: ReadonlySet<ColorScheme> = new Set(['light', 'dark', 'auto']);

/** Supported Benthic OKLCH color preset identifiers. */
export const THEME_PRESET_VALUES: readonly ThemePreset[] = [
  'benthic',
  'teal',
  'indigo',
  'green',
  'orange',
  'pink',
];

/** Supported Benthic topbar visual style identifiers. */
export const TOPBAR_STYLE_VALUES: readonly TopbarStyle[] = ['brand', 'surface'];

const VALID_THEME_PRESETS: ReadonlySet<ThemePreset> = new Set(THEME_PRESET_VALUES);

const VALID_TOPBAR_STYLES: ReadonlySet<TopbarStyle> = new Set(TOPBAR_STYLE_VALUES);

const VALID_RADII: ReadonlySet<BenthicRadius> = new Set(['xs', 'sm', 'md', 'lg', 'xl']);

const LAYOUT_CONFIG_KEYS: readonly LayoutConfigKey[] = [
  'menuMode',
  'colorScheme',
  'theme',
  'topbarStyle',
  'scale',
  'radius',
];

function normalizeMenuMode(value: unknown, fallback: MenuMode): MenuMode {
  if (value === 'mini') return 'slim';
  if (typeof value === 'string' && VALID_MENU_MODES.has(value as MenuMode)) {
    return value as MenuMode;
  }
  return fallback;
}

/**
 * Validates and normalizes an untrusted/partial config payload (e.g. JSON from a backend API or `localStorage`)
 * into a complete `LayoutConfig`, migrating legacy `menuMode: 'mini'` to `'slim'`.
 * Safe to use in React Server Components via `@nattawut-su/theme-benthic/server`.
 */
export function normalizeLayoutConfig(
  input: unknown,
  fallback: LayoutConfig = DEFAULT_LAYOUT_CONFIG
): LayoutConfig {
  if (!input || typeof input !== 'object') {
    return { ...fallback };
  }

  const parsed = input as Partial<Record<LayoutConfigKey, unknown>>;

  return {
    menuMode: normalizeMenuMode(parsed.menuMode, fallback.menuMode),
    colorScheme:
      typeof parsed.colorScheme === 'string' &&
      VALID_COLOR_SCHEMES.has(parsed.colorScheme as ColorScheme)
        ? (parsed.colorScheme as ColorScheme)
        : fallback.colorScheme,
    theme:
      typeof parsed.theme === 'string' &&
      VALID_THEME_PRESETS.has(parsed.theme as ThemePreset)
        ? (parsed.theme as ThemePreset)
        : fallback.theme,
    topbarStyle:
      typeof parsed.topbarStyle === 'string' &&
      VALID_TOPBAR_STYLES.has(parsed.topbarStyle as TopbarStyle)
        ? (parsed.topbarStyle as TopbarStyle)
        : fallback.topbarStyle,
    scale:
      typeof parsed.scale === 'number' &&
      Number.isFinite(parsed.scale) &&
      parsed.scale >= 12 &&
      parsed.scale <= 16
        ? Math.round(parsed.scale)
        : fallback.scale,
    radius:
      typeof parsed.radius === 'string' && VALID_RADII.has(parsed.radius as BenthicRadius)
        ? (parsed.radius as BenthicRadius)
        : fallback.radius,
  };
}

/** Shallow equality check across all 6 fields of `LayoutConfig`. */
export function areLayoutConfigsEqual(a: LayoutConfig, b: LayoutConfig): boolean {
  return (
    a.menuMode === b.menuMode &&
    a.colorScheme === b.colorScheme &&
    a.theme === b.theme &&
    a.topbarStyle === b.topbarStyle &&
    a.scale === b.scale &&
    a.radius === b.radius
  );
}

/** Expands `ConfigLockedOption` (`boolean` or partial object) into a complete per-field lock map. */
export function resolveLockedConfig(configLocked?: ConfigLockedOption): LockedLayoutConfig {
  if (configLocked === true) {
    return {
      menuMode: true,
      colorScheme: true,
      theme: true,
      topbarStyle: true,
      scale: true,
      radius: true,
    };
  }

  if (!configLocked) {
    return {
      menuMode: false,
      colorScheme: false,
      theme: false,
      topbarStyle: false,
      scale: false,
      radius: false,
    };
  }

  return {
    menuMode: Boolean(configLocked.menuMode),
    colorScheme: Boolean(configLocked.colorScheme),
    theme: Boolean(configLocked.theme),
    topbarStyle: Boolean(configLocked.topbarStyle),
    scale: Boolean(configLocked.scale),
    radius: Boolean(configLocked.radius),
  };
}

/** Returns `true` when every field in `LockedLayoutConfig` is locked. */
export function isFullyLockedConfig(locked: LockedLayoutConfig): boolean {
  return LAYOUT_CONFIG_KEYS.every((key) => locked[key]);
}

/** Enforces locked fields from `initialConfig` over a candidate `LayoutConfig`. */
export function applyLockedConfig(
  candidate: LayoutConfig,
  initialConfig: LayoutConfig,
  locked: LockedLayoutConfig
): LayoutConfig {
  return {
    menuMode: locked.menuMode ? initialConfig.menuMode : candidate.menuMode,
    colorScheme: locked.colorScheme ? initialConfig.colorScheme : candidate.colorScheme,
    theme: locked.theme ? initialConfig.theme : candidate.theme,
    topbarStyle: locked.topbarStyle ? initialConfig.topbarStyle : candidate.topbarStyle,
    scale: locked.scale ? initialConfig.scale : candidate.scale,
    radius: locked.radius ? initialConfig.radius : candidate.radius,
  };
}

/** Creates the default synchronous `window.localStorage` persistence adapter. */
export function createLocalStorageConfigStorage(
  storageKey: string = DEFAULT_STORAGE_KEY
): BenthicConfigStorage {
  return {
    load() {
      if (typeof window === 'undefined') return null;
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) return null;
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;
        return parsed as Partial<LayoutConfig>;
      } catch {
        return null;
      }
    },
    save(config) {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(config));
      } catch {
        // ignore storage quota errors
      }
    },
    remove() {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore storage errors
      }
    },
  };
}
