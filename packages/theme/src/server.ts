import React from 'react';
import {
  ColorSchemeScript,
  mantineHtmlProps,
  type ColorSchemeScriptProps,
} from '@mantine/core';
import {
  DEFAULT_LAYOUT_CONFIG,
  DEFAULT_STORAGE_KEY,
  THEME_PRESET_VALUES,
  TOPBAR_STYLE_VALUES,
  normalizeLayoutConfig,
  resolveLockedConfig,
} from './config/storage';
import type {
  ConfigLockedOption,
  LayoutConfig,
  ThemePreset,
  TopbarStyle,
} from './types/layout';

/** `localStorage` key synchronized between `BenthicColorSchemeScript` and `BenthicProvider`. */
export const BENTHIC_COLOR_SCHEME_KEY = 'benthic-color-scheme';

/** Config subset accepted by `getBenthicHtmlProps()`. */
export type BenthicHtmlPropsConfig = Partial<
  Pick<LayoutConfig, 'theme' | 'topbarStyle' | 'colorScheme'>
>;

/** Props for the RSC-safe `BenthicColorSchemeScript`. */
export interface BenthicColorSchemeScriptProps extends ColorSchemeScriptProps {
  /** Default/fallback theme preset applied before hydration. @default 'benthic' */
  defaultTheme?: ThemePreset;
  /** Default/fallback topbar style applied before hydration. @default 'brand' */
  defaultTopbarStyle?: TopbarStyle;
  /** `localStorage` key storing serialized `LayoutConfig` JSON. @default 'benthic-layout-config' */
  storageKey?: string;
  /** Lock all fields (`true`) or specific fields (`{ theme: true, topbarStyle: true }`) to defaults. */
  lockedConfig?: ConfigLockedOption;
}

function serializeScriptValue(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029');
}

function buildBenthicThemeScript({
  defaultTheme,
  defaultTopbarStyle,
  storageKey,
  lockTheme,
  lockTopbarStyle,
}: {
  defaultTheme: ThemePreset;
  defaultTopbarStyle: TopbarStyle;
  storageKey: string;
  lockTheme: boolean;
  lockTopbarStyle: boolean;
}): string {
  const themeLiteral = serializeScriptValue(defaultTheme);
  const topbarLiteral = serializeScriptValue(defaultTopbarStyle);

  if (lockTheme && lockTopbarStyle) {
    return `(function(){var r=document.documentElement;r.setAttribute('data-theme-preset',${themeLiteral});r.setAttribute('data-topbar-style',${topbarLiteral});})();`;
  }

  const keyLiteral = serializeScriptValue(storageKey);
  const themesLiteral = serializeScriptValue(THEME_PRESET_VALUES);
  const topbarsLiteral = serializeScriptValue(TOPBAR_STYLE_VALUES);
  const readTheme = lockTheme
    ? ''
    : `if(typeof p.theme==='string'&&ts.indexOf(p.theme)!==-1)t=p.theme;`;
  const readTopbar = lockTopbarStyle
    ? ''
    : `if(typeof p.topbarStyle==='string'&&bs.indexOf(p.topbarStyle)!==-1)b=p.topbarStyle;`;

  return `(function(){var t=${themeLiteral};var b=${topbarLiteral};var ts=${themesLiteral};var bs=${topbarsLiteral};try{var s=window.localStorage.getItem(${keyLiteral});if(s){var p=JSON.parse(s);if(p&&typeof p==='object'){${readTheme}${readTopbar}}}}catch(e){}var r=document.documentElement;r.setAttribute('data-theme-preset',t);r.setAttribute('data-topbar-style',b);})();`;
}

/**
 * Returns SSR-safe HTML attributes (`suppressHydrationWarning`, `data-mantine-color-scheme`,
 * `data-theme-preset`, and `data-topbar-style`) to spread onto `<html>` in Next.js Root `app/layout.tsx`.
 */
export function getBenthicHtmlProps(config?: BenthicHtmlPropsConfig) {
  const normalized = normalizeLayoutConfig(config, DEFAULT_LAYOUT_CONFIG);
  const colorSchemeAttr =
    config?.colorScheme === 'light' || config?.colorScheme === 'dark'
      ? normalized.colorScheme
      : mantineHtmlProps['data-mantine-color-scheme'];

  return {
    ...mantineHtmlProps,
    'data-mantine-color-scheme': colorSchemeAttr,
    'data-theme-preset': normalized.theme,
    'data-topbar-style': normalized.topbarStyle,
  };
}

/**
 * RSC-safe pre-hydration script to place inside `<head>` in Next.js Root `app/layout.tsx` to prevent FOUC.
 * Sets `data-mantine-color-scheme` (via Mantine `ColorSchemeScript`), `data-theme-preset`, and `data-topbar-style`
 * before first paint. Automatically derives `forceColorScheme` when `lockedConfig.colorScheme` is `true`
 * and `defaultColorScheme` is `'light'` or `'dark'`.
 */
export function BenthicColorSchemeScript({
  defaultTheme,
  defaultTopbarStyle,
  storageKey = DEFAULT_STORAGE_KEY,
  lockedConfig,
  defaultColorScheme = 'light',
  forceColorScheme,
  localStorageKey = BENTHIC_COLOR_SCHEME_KEY,
  ...restProps
}: BenthicColorSchemeScriptProps) {
  const normalized = normalizeLayoutConfig(
    { theme: defaultTheme, topbarStyle: defaultTopbarStyle },
    DEFAULT_LAYOUT_CONFIG
  );
  const locked = resolveLockedConfig(lockedConfig);
  const resolvedForceColorScheme =
    forceColorScheme ??
    (locked.colorScheme && (defaultColorScheme === 'light' || defaultColorScheme === 'dark')
      ? defaultColorScheme
      : undefined);

  const themeScript = buildBenthicThemeScript({
    defaultTheme: normalized.theme,
    defaultTopbarStyle: normalized.topbarStyle,
    storageKey,
    lockTheme: locked.theme,
    lockTopbarStyle: locked.topbarStyle,
  });

  return React.createElement(
    React.Fragment,
    null,
    React.createElement(ColorSchemeScript, {
      defaultColorScheme,
      forceColorScheme: resolvedForceColorScheme,
      localStorageKey,
      ...restProps,
    }),
    React.createElement('script', {
      nonce: restProps.nonce,
      suppressHydrationWarning: true,
      'data-benthic-script': 'true',
      dangerouslySetInnerHTML: { __html: themeScript },
    })
  );
}

export {
  DEFAULT_LAYOUT_CONFIG,
  DEFAULT_STORAGE_KEY,
  normalizeLayoutConfig,
} from './config/storage';
export { mantineHtmlProps };
export type { ColorSchemeScriptProps };
export type { ConfigLockedOption, LayoutConfig, ThemePreset, TopbarStyle };
