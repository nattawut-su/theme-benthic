import React from 'react';
import { ColorSchemeScript, type ColorSchemeScriptProps } from '@mantine/core';

export const BENTHIC_COLOR_SCHEME_KEY = 'benthic-color-scheme';

export function BenthicColorSchemeScript(props: ColorSchemeScriptProps) {
  return React.createElement(ColorSchemeScript, {
    defaultColorScheme: 'light',
    localStorageKey: BENTHIC_COLOR_SCHEME_KEY,
    ...props,
  });
}

export {
  DEFAULT_LAYOUT_CONFIG,
  normalizeLayoutConfig,
} from './config/storage';
export { mantineHtmlProps } from '@mantine/core';
export type { ColorSchemeScriptProps };
export type { LayoutConfig } from './types/layout';
