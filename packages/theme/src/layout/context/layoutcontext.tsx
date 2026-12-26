'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  MantineProvider,
  localStorageColorSchemeManager,
  useMantineColorScheme,
} from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { RoutingProvider } from '../../routing/RoutingContext';
import { createBenthicTheme, DEFAULT_LAYOUT_CONFIG } from '@/theme/presets';
import type {
  BenthicProviderProps,
  ChildContainerProps,
  ColorScheme,
  LayoutConfig,
  LayoutContextProps,
  LayoutState,
  MenuMode,
} from '@/types/layout';

const VALID_MENU_MODES: readonly MenuMode[] = [
  'static',
  'overlay',
  'slim',
  'slim-plus',
  'horizontal',
  'inline',
];

function normalizeMenuMode(value: unknown, fallback: MenuMode): MenuMode {
  if (value === 'mini') return 'slim';
  if (typeof value === 'string' && VALID_MENU_MODES.includes(value as MenuMode)) {
    return value as MenuMode;
  }
  return fallback;
}

const DEFAULT_STORAGE_KEY = 'benthic-layout-config';
const COLOR_SCHEME_STORAGE_KEY = 'benthic-color-scheme';

const colorSchemeManager = localStorageColorSchemeManager({
  key: COLOR_SCHEME_STORAGE_KEY,
});

export const LayoutContext = createContext<LayoutContextProps>({
  layoutConfig: DEFAULT_LAYOUT_CONFIG,
  setLayoutConfig: () => {},
  resetLayoutConfig: () => {},
  layoutState: {
    staticMenuDesktopInactive: false,
    overlayMenuActive: false,
    mobileMenuOpened: false,
    configSidebarVisible: false,
  },
  setLayoutState: () => {},
  onMenuToggle: () => {},
  openConfigSidebar: () => {},
  closeConfigSidebar: () => {},
});

export function useLayout(): LayoutContextProps {
  return useContext(LayoutContext);
}

function readStoredConfig(storageKey: string, fallback: LayoutConfig): LayoutConfig {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LayoutConfig>;
    return {
      menuMode: normalizeMenuMode(parsed.menuMode, fallback.menuMode),
      colorScheme: parsed.colorScheme === 'dark' || parsed.colorScheme === 'auto' || parsed.colorScheme === 'light'
        ? parsed.colorScheme
        : fallback.colorScheme,
      theme: parsed.theme && ['benthic', 'teal', 'indigo', 'green', 'orange', 'pink'].includes(parsed.theme)
        ? parsed.theme
        : fallback.theme,
      topbarStyle: parsed.topbarStyle === 'surface' || parsed.topbarStyle === 'brand'
        ? parsed.topbarStyle
        : fallback.topbarStyle,
      scale: typeof parsed.scale === 'number' && parsed.scale >= 12 && parsed.scale <= 16
        ? parsed.scale
        : fallback.scale,
      radius: parsed.radius && ['xs', 'sm', 'md', 'lg', 'xl'].includes(parsed.radius)
        ? parsed.radius
        : fallback.radius,
    };
  } catch {
    return fallback;
  }
}

interface LayoutBridgeProps {
  children: React.ReactNode;
  layoutConfig: LayoutConfig;
  setRawLayoutConfig: Dispatch<SetStateAction<LayoutConfig>>;
  initialConfig: LayoutConfig;
  storageKey: string;
}

const LayoutBridge = ({
  children,
  layoutConfig,
  setRawLayoutConfig,
  initialConfig,
  storageKey,
}: LayoutBridgeProps) => {
  const { colorScheme: mantineColorScheme, setColorScheme: setMantineColorScheme } = useMantineColorScheme();

  const [layoutState, setLayoutState] = useState<LayoutState>({
    staticMenuDesktopInactive: false,
    overlayMenuActive: false,
    mobileMenuOpened: false,
    configSidebarVisible: false,
  });

  // Sync Mantine color scheme into layoutConfig state if changed externally
  useEffect(() => {
    setRawLayoutConfig((prev) =>
      prev.colorScheme === mantineColorScheme ? prev : { ...prev, colorScheme: mantineColorScheme as ColorScheme }
    );
  }, [mantineColorScheme, setRawLayoutConfig]);

  // Synchronize DOM attributes for preset & topbar style
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme-preset', layoutConfig.theme);
    root.setAttribute('data-topbar-style', layoutConfig.topbarStyle);
  }, [layoutConfig.theme, layoutConfig.topbarStyle]);

  const setLayoutConfig: Dispatch<SetStateAction<LayoutConfig>> = useCallback(
    (updater) => {
      setRawLayoutConfig((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (next.colorScheme !== prev.colorScheme) {
          setMantineColorScheme(next.colorScheme);
        }
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    [setRawLayoutConfig, setMantineColorScheme, storageKey]
  );

  const resetLayoutConfig = useCallback(() => {
    setMantineColorScheme(initialConfig.colorScheme);
    setRawLayoutConfig(initialConfig);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore storage errors
    }
  }, [initialConfig, setMantineColorScheme, setRawLayoutConfig, storageKey]);

  const onMenuToggle = useCallback(() => {
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1200;

    if (!isDesktop) {
      setLayoutState((prev) => ({ ...prev, mobileMenuOpened: !prev.mobileMenuOpened }));
      return;
    }

    if (layoutConfig.menuMode === 'overlay') {
      setLayoutState((prev) => ({ ...prev, overlayMenuActive: !prev.overlayMenuActive }));
      return;
    }

    if (layoutConfig.menuMode === 'horizontal' || layoutConfig.menuMode === 'inline') {
      return;
    }

    setLayoutState((prev) => ({
      ...prev,
      staticMenuDesktopInactive: !prev.staticMenuDesktopInactive,
    }));
  }, [layoutConfig.menuMode]);

  const openConfigSidebar = useCallback(() => {
    setLayoutState((prev) => ({ ...prev, configSidebarVisible: true }));
  }, []);

  const closeConfigSidebar = useCallback(() => {
    setLayoutState((prev) => ({ ...prev, configSidebarVisible: false }));
  }, []);

  const value = useMemo<LayoutContextProps>(
    () => ({
      layoutConfig: { ...layoutConfig, colorScheme: mantineColorScheme as ColorScheme },
      setLayoutConfig,
      resetLayoutConfig,
      layoutState,
      setLayoutState,
      onMenuToggle,
      openConfigSidebar,
      closeConfigSidebar,
    }),
    [
      layoutConfig,
      mantineColorScheme,
      setLayoutConfig,
      resetLayoutConfig,
      layoutState,
      onMenuToggle,
      openConfigSidebar,
      closeConfigSidebar,
    ]
  );

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
};

export const BenthicProvider = ({
  children,
  defaultConfig,
  storageKey = DEFAULT_STORAGE_KEY,
  router,
  notificationsProps,
  themeOverrides,
}: BenthicProviderProps) => {
  const initialConfig = useMemo<LayoutConfig>(
    () => ({
      ...DEFAULT_LAYOUT_CONFIG,
      ...defaultConfig,
    }),
    [defaultConfig]
  );

  const [layoutConfig, setRawLayoutConfig] = useState<LayoutConfig>(initialConfig);

  // Hydrate persisted config on client after mount to avoid SSR hydration mismatch
  useEffect(() => {
    const stored = readStoredConfig(storageKey, initialConfig);
    setRawLayoutConfig(stored);
  }, [storageKey, initialConfig]);

  const theme = useMemo(
    () =>
      createBenthicTheme({
        preset: layoutConfig.theme,
        scale: layoutConfig.scale,
        radius: layoutConfig.radius,
        overrides: themeOverrides,
      }),
    [layoutConfig.theme, layoutConfig.scale, layoutConfig.radius, themeOverrides]
  );

  return (
    <MantineProvider
      theme={theme}
      defaultColorScheme={initialConfig.colorScheme}
      colorSchemeManager={colorSchemeManager}
    >
      <ModalsProvider>
        <Notifications position="top-right" {...notificationsProps} />
        <LayoutBridge
          layoutConfig={layoutConfig}
          setRawLayoutConfig={setRawLayoutConfig}
          initialConfig={initialConfig}
          storageKey={storageKey}
        >
          <RoutingProvider router={router}>{children}</RoutingProvider>
        </LayoutBridge>
      </ModalsProvider>
    </MantineProvider>
  );
};

/**
 * Convenience alias matching Pelagic's LayoutProvider naming.
 */
export const LayoutProvider = ({ children }: ChildContainerProps) => (
  <BenthicProvider>{children}</BenthicProvider>
);
