import React from 'react';
import { ColorSchemeScript, mantineHtmlProps, type ColorSchemeScriptProps } from '@mantine/core';

export const BENTHIC_COLOR_SCHEME_KEY = 'benthic-color-scheme';

export function BenthicColorSchemeScript(props: ColorSchemeScriptProps) {
  return React.createElement(ColorSchemeScript, {
    defaultColorScheme: 'light',
    localStorageKey: BENTHIC_COLOR_SCHEME_KEY,
    ...props,
  });
}

export { ColorSchemeScript, mantineHtmlProps };
export type { ColorSchemeScriptProps };
