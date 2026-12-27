'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useInsertionEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  MantineProvider,
  localStorageColorSchemeManager,
  useMantineColorScheme,
  type MantineColorScheme,
  type MantineColorSchemeManager,
} from '@mantine/core';
import { ModalsProvider } from '@mantine/modals';
import { Notifications } from '@mantine/notifications';
import { RoutingProvider } from '../../routing/RoutingContext';
import {
  DEFAULT_LAYOUT_CONFIG,
  DEFAULT_STORAGE_KEY,
  applyLockedConfig,
  areLayoutConfigsEqual,
  createLocalStorageConfigStorage,
  isFullyLockedConfig,
  normalizeLayoutConfig,
  resolveLockedConfig,
} from '@/config/storage';
import { createBenthicTheme } from '@/theme/presets';
import type {
  BenthicConfigStorage,
  BenthicProviderProps,
  ChildContainerProps,
  ColorScheme,
  ConfigSaveMode,
  ConfigStorageOperation,
  LayoutConfig,
  LayoutContextProps,
  LayoutState,
  LockedLayoutConfig,
} from '@/types/layout';

const COLOR_SCHEME_STORAGE_KEY = 'benthic-color-scheme';

const baseColorSchemeManager = localStorageColorSchemeManager({
  key: COLOR_SCHEME_STORAGE_KEY,
});

const UNLOCKED_CONFIG: Readonly<LockedLayoutConfig> = {
  menuMode: false,
  colorScheme: false,
  theme: false,
  topbarStyle: false,
  scale: false,
  radius: false,
};

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value != null &&
    (typeof value === 'object' || typeof value === 'function') &&
    typeof (value as PromiseLike<unknown>).then === 'function'
  );
}

function dropPendingSaves(pendingSaveRef: React.RefObject<PendingSaveBatch | null>) {
  const dropped = pendingSaveRef.current;
  if (!dropped) return;
  pendingSaveRef.current = null;
  for (const resolve of dropped.resolvers) {
    resolve(false);
  }
}

type StorageKind = 'default' | 'custom' | 'none';

export const LayoutContext = createContext<LayoutContextProps>({
  layoutConfig: DEFAULT_LAYOUT_CONFIG,
  setLayoutConfig: () => {},
  resetLayoutConfig: async () => false,
  saveLayoutConfig: async () => false,
  discardLayoutConfig: () => {},
  reloadLayoutConfig: async () => DEFAULT_LAYOUT_CONFIG,
  configSaveMode: 'auto',
  lockedConfig: UNLOCKED_CONFIG,
  isConfigFullyLocked: false,
  hasUnsavedConfig: false,
  isConfigLoading: false,
  isConfigSaving: false,
  configError: null,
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

/** Accesses Benthic layout state, theme configuration, persistence actions, and lock status. */
export function useLayout(): LayoutContextProps {
  return useContext(LayoutContext);
}

interface PendingSaveBatch {
  config: LayoutConfig;
  resolvers: Array<(ok: boolean) => void>;
}

interface LayoutBridgeProps {
  children: React.ReactNode;
  layoutConfig: LayoutConfig;
  setRawLayoutConfig: Dispatch<SetStateAction<LayoutConfig>>;
  initialConfig: LayoutConfig;
  storageKey: string;
  storageKind: StorageKind;
  storageRef: React.RefObject<BenthicConfigStorage | null>;
  configSaveMode: ConfigSaveMode;
  lockedConfig: LockedLayoutConfig;
  isConfigFullyLocked: boolean;
  useMemoryColorSchemeRef: React.RefObject<boolean>;
  allowColorSchemePersistRef: React.RefObject<boolean>;
  onConfigChangeRef: React.RefObject<((config: LayoutConfig) => void) | undefined>;
  onConfigResetRef: React.RefObject<((config: LayoutConfig) => void) | undefined>;
  onStorageErrorRef: React.RefObject<
    ((error: unknown, operation: ConfigStorageOperation) => void) | undefined
  >;
}

const LayoutBridge = ({
  children,
  layoutConfig,
  setRawLayoutConfig,
  initialConfig,
  storageKey,
  storageKind,
  storageRef,
  configSaveMode,
  lockedConfig,
  isConfigFullyLocked,
  useMemoryColorSchemeRef,
  allowColorSchemePersistRef,
  onConfigChangeRef,
  onConfigResetRef,
  onStorageErrorRef,
}: LayoutBridgeProps) => {
  const { colorScheme: mantineColorScheme, setColorScheme: setMantineColorScheme } =
    useMantineColorScheme();

  const [savedConfig, setSavedConfig] = useState<LayoutConfig>(initialConfig);
  const [isConfigLoading, setIsConfigLoading] = useState(false);
  const [isConfigSaving, setIsConfigSaving] = useState(false);
  const [configError, setConfigError] = useState<unknown>(null);

  const [layoutState, setLayoutState] = useState<LayoutState>({
    staticMenuDesktopInactive: false,
    overlayMenuActive: false,
    mobileMenuOpened: false,
    configSidebarVisible: false,
  });

  const mountedRef = useRef(true);
  const layoutConfigRef = useRef(layoutConfig);
  layoutConfigRef.current = layoutConfig;
  const savedConfigRef = useRef(savedConfig);
  savedConfigRef.current = savedConfig;

  const userMutationVersionRef = useRef(0);
  const loadSeqRef = useRef(0);
  const isSaveFlushingRef = useRef(false);
  const activeSavePromiseRef = useRef<Promise<void> | null>(null);
  const pendingSaveRef = useRef<PendingSaveBatch | null>(null);
  const isResettingRef = useRef(false);
  const hasHydratedAttributesRef = useRef(isConfigFullyLocked || storageKind === 'none');

  const syncDocumentAttributes = useCallback((config: LayoutConfig) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme-preset', config.theme);
    root.setAttribute('data-topbar-style', config.topbarStyle);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const persistCommittedColorScheme = useCallback(
    (scheme: ColorScheme) => {
      if (!useMemoryColorSchemeRef.current) {
        baseColorSchemeManager.set(scheme);
      }
    },
    [useMemoryColorSchemeRef]
  );

  const applyMantineColorScheme = useCallback(
    (scheme: ColorScheme, persistToCache: boolean) => {
      const prevAllow = allowColorSchemePersistRef.current;
      allowColorSchemePersistRef.current = persistToCache;
      try {
        setMantineColorScheme(scheme);
      } finally {
        allowColorSchemePersistRef.current = prevAllow;
      }
      if (persistToCache) {
        persistCommittedColorScheme(scheme);
      }
    },
    [allowColorSchemePersistRef, persistCommittedColorScheme, setMantineColorScheme]
  );

  // Keep layoutConfig aligned with lockedConfig when initialConfig or lockedConfig changes
  useEffect(() => {
    const enforced = applyLockedConfig(layoutConfigRef.current, initialConfig, lockedConfig);
    if (!areLayoutConfigsEqual(enforced, layoutConfigRef.current)) {
      layoutConfigRef.current = enforced;
      setRawLayoutConfig(enforced);
    }
    const enforcedSaved = applyLockedConfig(savedConfigRef.current, initialConfig, lockedConfig);
    if (!areLayoutConfigsEqual(enforcedSaved, savedConfigRef.current)) {
      savedConfigRef.current = enforcedSaved;
      setSavedConfig(enforcedSaved);
    }
  }, [initialConfig, lockedConfig, setRawLayoutConfig]);

  // Close config sidebar if config becomes fully locked
  useEffect(() => {
    if (isConfigFullyLocked) {
      setLayoutState((prev) =>
        prev.configSidebarVisible ? { ...prev, configSidebarVisible: false } : prev
      );
    }
  }, [isConfigFullyLocked]);

  // Sync Mantine color scheme into layoutConfig state if changed externally
  useEffect(() => {
    if (lockedConfig.colorScheme) return;
    const current = layoutConfigRef.current;
    const scheme = mantineColorScheme as ColorScheme;
    if (current.colorScheme === scheme) return;

    const wasClean = areLayoutConfigsEqual(current, savedConfigRef.current);
    const next = { ...current, colorScheme: scheme };
    layoutConfigRef.current = next;
    setRawLayoutConfig(next);

    if (wasClean && (configSaveMode === 'auto' || storageKind === 'default')) {
      const nextSaved = { ...savedConfigRef.current, colorScheme: scheme };
      savedConfigRef.current = nextSaved;
      setSavedConfig(nextSaved);
    }
  }, [mantineColorScheme, lockedConfig.colorScheme, configSaveMode, storageKind, setRawLayoutConfig]);

  // Synchronize DOM attributes for preset & topbar style after initial storage hydration
  // so pre-hydration script attributes are not overwritten back to defaults before runLoad() completes.
  useEffect(() => {
    if (!hasHydratedAttributesRef.current) return;
    syncDocumentAttributes(layoutConfig);
  }, [layoutConfig, syncDocumentAttributes]);

  const runLoad = useCallback(
    (isExplicitReload: boolean): Promise<LayoutConfig> => {
      if (isConfigFullyLocked) {
        hasHydratedAttributesRef.current = true;
        layoutConfigRef.current = initialConfig;
        savedConfigRef.current = initialConfig;
        setRawLayoutConfig(initialConfig);
        setSavedConfig(initialConfig);
        syncDocumentAttributes(initialConfig);
        setConfigError(null);
        setIsConfigLoading(false);
        return Promise.resolve(initialConfig);
      }

      const storage = storageRef.current;
      if (!storage) {
        hasHydratedAttributesRef.current = true;
        syncDocumentAttributes(layoutConfigRef.current);
        setIsConfigLoading(false);
        return Promise.resolve(layoutConfigRef.current);
      }

      const seq = ++loadSeqRef.current;
      const startMutationVersion = userMutationVersionRef.current;

      const applyLoaded = (raw: Partial<LayoutConfig> | null | undefined): LayoutConfig => {
        if (!mountedRef.current || loadSeqRef.current !== seq) {
          return layoutConfigRef.current;
        }
        if (!isExplicitReload && userMutationVersionRef.current !== startMutationVersion) {
          return layoutConfigRef.current;
        }

        hasHydratedAttributesRef.current = true;

        if (raw == null) {
          if (storageKind === 'custom' || isExplicitReload) {
            layoutConfigRef.current = initialConfig;
            savedConfigRef.current = initialConfig;
            setRawLayoutConfig(initialConfig);
            setSavedConfig(initialConfig);
            syncDocumentAttributes(initialConfig);
            setConfigError(null);
            if (!lockedConfig.colorScheme) {
              applyMantineColorScheme(initialConfig.colorScheme, true);
            }
            return initialConfig;
          }

          syncDocumentAttributes(layoutConfigRef.current);
          setConfigError(null);
          return layoutConfigRef.current;
        }

        const hydrated = applyLockedConfig(
          normalizeLayoutConfig(raw, initialConfig),
          initialConfig,
          lockedConfig
        );
        layoutConfigRef.current = hydrated;
        savedConfigRef.current = hydrated;
        setRawLayoutConfig(hydrated);
        setSavedConfig(hydrated);
        syncDocumentAttributes(hydrated);
        setConfigError(null);
        if (!lockedConfig.colorScheme) {
          applyMantineColorScheme(hydrated.colorScheme, true);
        }
        return hydrated;
      };

      const handleLoadError = (error: unknown): LayoutConfig => {
        if (mountedRef.current && loadSeqRef.current === seq) {
          hasHydratedAttributesRef.current = true;
          syncDocumentAttributes(layoutConfigRef.current);
          setConfigError(error);
          onStorageErrorRef.current?.(error, 'load');
        }
        return layoutConfigRef.current;
      };

      let result:
        | Partial<LayoutConfig>
        | null
        | undefined
        | Promise<Partial<LayoutConfig> | null | undefined>;
      try {
        result = storage.load();
      } catch (error) {
        return Promise.resolve(handleLoadError(error));
      }

      if (!isPromiseLike(result)) {
        return Promise.resolve(applyLoaded(result));
      }

      setIsConfigLoading(true);
      return Promise.resolve(result)
        .then((loaded) => applyLoaded(loaded))
        .catch((error) => handleLoadError(error))
        .finally(() => {
          if (mountedRef.current && loadSeqRef.current === seq) {
            setIsConfigLoading(false);
          }
        });
    },
    [
      applyMantineColorScheme,
      initialConfig,
      isConfigFullyLocked,
      lockedConfig,
      onStorageErrorRef,
      setRawLayoutConfig,
      storageKind,
      storageRef,
      syncDocumentAttributes,
    ]
  );

  // Hydrate persisted config on mount, when storageKey/storageKind changes, or when unlocked from full lock
  useEffect(() => {
    void runLoad(false);
    // Intentionally excludes `runLoad` changes from inline storage object identity;
    // storageRef always points to the latest storage implementation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, storageKind, isConfigFullyLocked]);

  const commitSaveSuccess = useCallback(
    (committed: LayoutConfig) => {
      if (!mountedRef.current) return;
      savedConfigRef.current = committed;
      setSavedConfig(committed);
      setConfigError(null);
      if (!lockedConfig.colorScheme) {
        persistCommittedColorScheme(committed.colorScheme);
      }
      onConfigChangeRef.current?.(committed);
    },
    [lockedConfig.colorScheme, onConfigChangeRef, persistCommittedColorScheme]
  );

  const reportSaveFailure = useCallback(
    (error: unknown) => {
      if (!mountedRef.current) return;
      setConfigError(error);
      onStorageErrorRef.current?.(error, 'save');
    },
    [onStorageErrorRef]
  );

  const runAsyncSaveLoop = useCallback(
    async (
      initialTarget: LayoutConfig,
      initialResolve: (ok: boolean) => void,
      initialPromise: PromiseLike<unknown>
    ) => {
      let currentTarget = initialTarget;
      let currentResolvers: Array<(ok: boolean) => void> = [initialResolve];
      let currentPromise: PromiseLike<unknown> | null = initialPromise;

      while (true) {
        let ok = true;
        try {
          if (currentPromise) {
            await currentPromise;
          } else if (storageRef.current) {
            await Promise.resolve(storageRef.current.save(currentTarget));
          }
          commitSaveSuccess(currentTarget);
        } catch (error) {
          ok = false;
          reportSaveFailure(error);
        }

        for (const r of currentResolvers) {
          r(ok);
        }

        const nextBatch = pendingSaveRef.current;
        if (!nextBatch || !mountedRef.current) {
          dropPendingSaves(pendingSaveRef);
          break;
        }

        pendingSaveRef.current = null;
        currentTarget = nextBatch.config;
        currentResolvers = nextBatch.resolvers;
        currentPromise = null;
      }

      isSaveFlushingRef.current = false;
      activeSavePromiseRef.current = null;
      if (mountedRef.current && !isResettingRef.current) {
        setIsConfigSaving(false);
      }
    },
    [commitSaveSuccess, reportSaveFailure, storageRef]
  );

  const enqueueSave = useCallback(
    (target: LayoutConfig): Promise<boolean> => {
      if (isConfigFullyLocked || isResettingRef.current) {
        return Promise.resolve(false);
      }

      if (isSaveFlushingRef.current) {
        return new Promise<boolean>((resolve) => {
          if (pendingSaveRef.current) {
            pendingSaveRef.current.config = target;
            pendingSaveRef.current.resolvers.push(resolve);
          } else {
            pendingSaveRef.current = { config: target, resolvers: [resolve] };
          }
        });
      }

      const storage = storageRef.current;
      if (!storage) {
        commitSaveSuccess(target);
        return Promise.resolve(true);
      }

      let firstResult: unknown;
      try {
        firstResult = storage.save(target);
      } catch (error) {
        reportSaveFailure(error);
        return Promise.resolve(false);
      }

      if (!isPromiseLike(firstResult)) {
        commitSaveSuccess(target);
        return Promise.resolve(true);
      }

      return new Promise<boolean>((resolve) => {
        isSaveFlushingRef.current = true;
        setIsConfigSaving(true);
        activeSavePromiseRef.current = runAsyncSaveLoop(target, resolve, firstResult);
      });
    },
    [commitSaveSuccess, isConfigFullyLocked, reportSaveFailure, runAsyncSaveLoop, storageRef]
  );

  const setLayoutConfig: Dispatch<SetStateAction<LayoutConfig>> = useCallback(
    (updater) => {
      if (isConfigFullyLocked) return;

      const prev = layoutConfigRef.current;
      const rawNext = typeof updater === 'function' ? updater(prev) : updater;
      const next = applyLockedConfig(normalizeLayoutConfig(rawNext, prev), initialConfig, lockedConfig);

      if (areLayoutConfigsEqual(prev, next)) {
        return;
      }

      hasHydratedAttributesRef.current = true;
      userMutationVersionRef.current += 1;
      layoutConfigRef.current = next;
      setRawLayoutConfig(next);
      syncDocumentAttributes(next);
      setConfigError(null);

      if (next.colorScheme !== prev.colorScheme && !lockedConfig.colorScheme) {
        applyMantineColorScheme(next.colorScheme, configSaveMode === 'auto');
      }

      if (configSaveMode === 'auto') {
        void enqueueSave(next);
      }
    },
    [
      applyMantineColorScheme,
      configSaveMode,
      enqueueSave,
      initialConfig,
      isConfigFullyLocked,
      lockedConfig,
      setRawLayoutConfig,
      syncDocumentAttributes,
    ]
  );

  const saveLayoutConfig = useCallback((): Promise<boolean> => {
    if (isConfigFullyLocked) {
      return Promise.resolve(false);
    }
    return enqueueSave(layoutConfigRef.current);
  }, [enqueueSave, isConfigFullyLocked]);

  const discardLayoutConfig = useCallback(() => {
    const committed = savedConfigRef.current;
    const prev = layoutConfigRef.current;
    layoutConfigRef.current = committed;
    setRawLayoutConfig(committed);
    setConfigError(null);
    if (committed.colorScheme !== prev.colorScheme && !lockedConfig.colorScheme) {
      applyMantineColorScheme(committed.colorScheme, true);
    }
  }, [applyMantineColorScheme, lockedConfig.colorScheme, setRawLayoutConfig]);

  const resetLayoutConfig = useCallback((): Promise<boolean> => {
    if (isConfigFullyLocked) {
      return Promise.resolve(false);
    }

    userMutationVersionRef.current += 1;

    // Drop any queued (not yet started) coalesced saves
    dropPendingSaves(pendingSaveRef);

    const commitResetSuccess = () => {
      if (!mountedRef.current) return;
      layoutConfigRef.current = initialConfig;
      savedConfigRef.current = initialConfig;
      setRawLayoutConfig(initialConfig);
      setSavedConfig(initialConfig);
      setConfigError(null);
      if (!lockedConfig.colorScheme) {
        applyMantineColorScheme(initialConfig.colorScheme, true);
      }
      onConfigResetRef.current?.(initialConfig);
    };

    const handleResetFailure = (error: unknown) => {
      if (!mountedRef.current) return;
      setConfigError(error);
      onStorageErrorRef.current?.(error, 'remove');
    };

    const invokeReset = (storage: BenthicConfigStorage): unknown => {
      return storage.remove ? storage.remove(initialConfig) : storage.save(initialConfig);
    };

    const storage = storageRef.current;

    if (!activeSavePromiseRef.current) {
      if (!storage) {
        commitResetSuccess();
        return Promise.resolve(true);
      }

      let resetResult: unknown;
      try {
        resetResult = invokeReset(storage);
      } catch (error) {
        handleResetFailure(error);
        return Promise.resolve(false);
      }

      if (!isPromiseLike(resetResult)) {
        commitResetSuccess();
        return Promise.resolve(true);
      }

      isResettingRef.current = true;
      setIsConfigSaving(true);
      return Promise.resolve(resetResult)
        .then(() => {
          commitResetSuccess();
          return true;
        })
        .catch((error) => {
          handleResetFailure(error);
          return false;
        })
        .finally(() => {
          isResettingRef.current = false;
          if (mountedRef.current && !isSaveFlushingRef.current) {
            setIsConfigSaving(false);
          }
        });
    }

    // Wait for any in-flight save to finish before resetting
    isResettingRef.current = true;
    setIsConfigSaving(true);
    return activeSavePromiseRef.current
      .then(async () => {
        dropPendingSaves(pendingSaveRef);
        const activeStorage = storageRef.current;
        if (activeStorage) {
          await Promise.resolve(invokeReset(activeStorage));
        }
        commitResetSuccess();
        return true;
      })
      .catch((error) => {
        handleResetFailure(error);
        return false;
      })
      .finally(() => {
        isResettingRef.current = false;
        if (mountedRef.current && !isSaveFlushingRef.current) {
          setIsConfigSaving(false);
        }
      });
  }, [
    applyMantineColorScheme,
    initialConfig,
    isConfigFullyLocked,
    lockedConfig.colorScheme,
    onConfigResetRef,
    onStorageErrorRef,
    setRawLayoutConfig,
    storageRef,
  ]);

  const reloadLayoutConfig = useCallback((): Promise<LayoutConfig> => {
    return runLoad(true);
  }, [runLoad]);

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
    if (isConfigFullyLocked) return;
    setLayoutState((prev) => ({ ...prev, configSidebarVisible: true }));
  }, [isConfigFullyLocked]);

  const closeConfigSidebar = useCallback(() => {
    setLayoutState((prev) => ({ ...prev, configSidebarVisible: false }));
  }, []);

  const effectiveColorScheme: ColorScheme = lockedConfig.colorScheme
    ? initialConfig.colorScheme
    : (mantineColorScheme as ColorScheme);

  const effectiveLayoutConfig = useMemo<LayoutConfig>(
    () =>
      applyLockedConfig(
        { ...layoutConfig, colorScheme: effectiveColorScheme },
        initialConfig,
        lockedConfig
      ),
    [layoutConfig, effectiveColorScheme, initialConfig, lockedConfig]
  );

  const hasUnsavedConfig = useMemo(
    () => !isConfigFullyLocked && !areLayoutConfigsEqual(effectiveLayoutConfig, savedConfig),
    [effectiveLayoutConfig, isConfigFullyLocked, savedConfig]
  );

  const value = useMemo<LayoutContextProps>(
    () => ({
      layoutConfig: effectiveLayoutConfig,
      setLayoutConfig,
      resetLayoutConfig,
      saveLayoutConfig,
      discardLayoutConfig,
      reloadLayoutConfig,
      configSaveMode,
      lockedConfig,
      isConfigFullyLocked,
      hasUnsavedConfig,
      isConfigLoading,
      isConfigSaving,
      configError,
      layoutState,
      setLayoutState,
      onMenuToggle,
      openConfigSidebar,
      closeConfigSidebar,
    }),
    [
      effectiveLayoutConfig,
      setLayoutConfig,
      resetLayoutConfig,
      saveLayoutConfig,
      discardLayoutConfig,
      reloadLayoutConfig,
      configSaveMode,
      lockedConfig,
      isConfigFullyLocked,
      hasUnsavedConfig,
      isConfigLoading,
      isConfigSaving,
      configError,
      layoutState,
      onMenuToggle,
      openConfigSidebar,
      closeConfigSidebar,
    ]
  );

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
};

/**
 * Root Benthic provider wrapping Mantine v10 (`MantineProvider`, `ModalsProvider`, `Notifications`),
 * `LayoutContext` persistence/locking, and `RoutingProvider`.
 * In Next.js App Router, import the pre-wired wrapper from `@nattawut-su/theme-benthic/next`.
 */
export const BenthicProvider = ({
  children,
  defaultConfig,
  storageKey = DEFAULT_STORAGE_KEY,
  configStorage,
  configSaveMode = 'auto',
  configLocked,
  onConfigChange,
  onConfigReset,
  onStorageError,
  router,
  notificationsProps,
  themeOverrides,
  nonce,
}: BenthicProviderProps) => {
  // Client navigations can return a new request nonce while the document CSP stays unchanged.
  const [documentNonce] = useState(nonce);
  const getStyleNonce = useCallback(() => documentNonce ?? '', [documentNonce]);

  // Mantine overlays use react-remove-scroll. Its style singleton reads get-nonce's
  // global fallback before inserting its scroll lock stylesheet.
  useInsertionEffect(() => {
    if (!documentNonce) return;
    const runtime = window as Window & { __webpack_nonce__?: string };
    if (runtime.__webpack_nonce__ !== undefined) return;
    runtime.__webpack_nonce__ = documentNonce;
    return () => {
      if (runtime.__webpack_nonce__ === documentNonce) delete runtime.__webpack_nonce__;
    };
  }, [documentNonce]);

  const initialConfig = useMemo<LayoutConfig>(
    () =>
      normalizeLayoutConfig(
        {
          menuMode: defaultConfig?.menuMode,
          colorScheme: defaultConfig?.colorScheme,
          theme: defaultConfig?.theme,
          topbarStyle: defaultConfig?.topbarStyle,
          scale: defaultConfig?.scale,
          radius: defaultConfig?.radius,
        },
        DEFAULT_LAYOUT_CONFIG
      ),
    [
      defaultConfig?.menuMode,
      defaultConfig?.colorScheme,
      defaultConfig?.theme,
      defaultConfig?.topbarStyle,
      defaultConfig?.scale,
      defaultConfig?.radius,
    ]
  );

  const resolvedLock = resolveLockedConfig(configLocked);
  const lockMenuMode = resolvedLock.menuMode;
  const lockColorScheme = resolvedLock.colorScheme;
  const lockTheme = resolvedLock.theme;
  const lockTopbarStyle = resolvedLock.topbarStyle;
  const lockScale = resolvedLock.scale;
  const lockRadius = resolvedLock.radius;

  const lockedConfig = useMemo<LockedLayoutConfig>(
    () => ({
      menuMode: lockMenuMode,
      colorScheme: lockColorScheme,
      theme: lockTheme,
      topbarStyle: lockTopbarStyle,
      scale: lockScale,
      radius: lockRadius,
    }),
    [lockMenuMode, lockColorScheme, lockTheme, lockTopbarStyle, lockScale, lockRadius]
  );

  const isConfigFullyLocked = useMemo(() => isFullyLockedConfig(lockedConfig), [lockedConfig]);

  let storageKind: StorageKind = 'default';
  if (configStorage === null) {
    storageKind = 'none';
  } else if (configStorage !== undefined) {
    storageKind = 'custom';
  }

  const defaultLocalStorage = useMemo(
    () => createLocalStorageConfigStorage(storageKey),
    [storageKey]
  );

  let resolvedStorage: BenthicConfigStorage | null = defaultLocalStorage;
  if (storageKind === 'none') {
    resolvedStorage = null;
  } else if (storageKind === 'custom') {
    resolvedStorage = configStorage ?? null;
  }

  const storageRef = useRef<BenthicConfigStorage | null>(resolvedStorage);
  storageRef.current = resolvedStorage;

  const onConfigChangeRef = useRef(onConfigChange);
  onConfigChangeRef.current = onConfigChange;

  const onConfigResetRef = useRef(onConfigReset);
  onConfigResetRef.current = onConfigReset;

  const onStorageErrorRef = useRef(onStorageError);
  onStorageErrorRef.current = onStorageError;

  const useMemoryColorSchemeRef = useRef(storageKind === 'none' || lockedConfig.colorScheme);
  useMemoryColorSchemeRef.current = storageKind === 'none' || lockedConfig.colorScheme;

  const allowColorSchemePersistRef = useRef(true);

  const colorSchemeManager = useMemo<MantineColorSchemeManager>(
    () => ({
      get(defaultValue: MantineColorScheme) {
        if (useMemoryColorSchemeRef.current) {
          return defaultValue;
        }
        return baseColorSchemeManager.get(defaultValue);
      },
      set(value: MantineColorScheme) {
        if (useMemoryColorSchemeRef.current || !allowColorSchemePersistRef.current) {
          return;
        }
        baseColorSchemeManager.set(value);
      },
      subscribe(onUpdate) {
        if (useMemoryColorSchemeRef.current) {
          return;
        }
        baseColorSchemeManager.subscribe(onUpdate);
      },
      unsubscribe() {
        baseColorSchemeManager.unsubscribe();
      },
      clear() {
        if (useMemoryColorSchemeRef.current) {
          return;
        }
        baseColorSchemeManager.clear();
      },
    }),
    []
  );

  const [layoutConfig, setRawLayoutConfig] = useState<LayoutConfig>(initialConfig);

  const effectiveThemeConfig = useMemo(
    () => applyLockedConfig(layoutConfig, initialConfig, lockedConfig),
    [layoutConfig, initialConfig, lockedConfig]
  );

  const theme = useMemo(
    () =>
      createBenthicTheme({
        preset: effectiveThemeConfig.theme,
        scale: effectiveThemeConfig.scale,
        radius: effectiveThemeConfig.radius,
        overrides: themeOverrides,
      }),
    [effectiveThemeConfig.theme, effectiveThemeConfig.scale, effectiveThemeConfig.radius, themeOverrides]
  );

  const forceColorScheme: 'light' | 'dark' | undefined =
    lockedConfig.colorScheme &&
    (initialConfig.colorScheme === 'light' || initialConfig.colorScheme === 'dark')
      ? initialConfig.colorScheme
      : undefined;

  return (
    <MantineProvider
      getStyleNonce={documentNonce ? getStyleNonce : undefined}
      theme={theme}
      defaultColorScheme={initialConfig.colorScheme}
      forceColorScheme={forceColorScheme}
      colorSchemeManager={colorSchemeManager}
    >
      <ModalsProvider>
        <Notifications position="top-right" {...notificationsProps} />
        <LayoutBridge
          layoutConfig={layoutConfig}
          setRawLayoutConfig={setRawLayoutConfig}
          initialConfig={initialConfig}
          storageKey={storageKey}
          storageKind={storageKind}
          storageRef={storageRef}
          configSaveMode={configSaveMode}
          lockedConfig={lockedConfig}
          isConfigFullyLocked={isConfigFullyLocked}
          useMemoryColorSchemeRef={useMemoryColorSchemeRef}
          allowColorSchemePersistRef={allowColorSchemePersistRef}
          onConfigChangeRef={onConfigChangeRef}
          onConfigResetRef={onConfigResetRef}
          onStorageErrorRef={onStorageErrorRef}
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
