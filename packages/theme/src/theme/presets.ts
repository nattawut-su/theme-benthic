import { createTheme, type MantineColorsTuple, type MantineThemeOverride } from '@mantine/core';
import type { BenthicRadius, LayoutConfig, ThemePreset } from '@/types/layout';

/**
 * Custom 10-shade deep-sea Benthic OKLCH color tuple (Deep Abyssal Blue-Teal).
 */
export const BENTHIC_COLOR_TUPLE: MantineColorsTuple = [
  'oklch(0.968 0.015 220)',
  'oklch(0.922 0.032 222)',
  'oklch(0.845 0.062 224)',
  'oklch(0.752 0.095 226)',
  'oklch(0.655 0.118 228)',
  'oklch(0.562 0.128 230)',
  'oklch(0.478 0.125 232)',
  'oklch(0.405 0.112 234)',
  'oklch(0.338 0.095 236)',
  'oklch(0.268 0.078 238)',
];

export interface ThemePresetMeta {
  id: ThemePreset;
  label: string;
  description: string;
  topbarColor: string;
  primaryColor: string;
}

export const BENTHIC_THEME_PRESETS: ThemePresetMeta[] = [
  {
    id: 'benthic',
    label: 'Benthic Abyss',
    description: 'Deep ocean blue-teal signature palette',
    topbarColor: '#0c4a6e',
    primaryColor: '#0e7490',
  },
  {
    id: 'teal',
    label: 'Reef Teal',
    description: 'Mantine v10 OKLCH teal',
    topbarColor: '#0f766e',
    primaryColor: '#12b886',
  },
  {
    id: 'indigo',
    label: 'Abyssal Indigo',
    description: 'Mantine v10 OKLCH indigo',
    topbarColor: '#3730a3',
    primaryColor: '#4c6ef5',
  },
  {
    id: 'green',
    label: 'Kelp Emerald',
    description: 'Mantine v10 OKLCH green',
    topbarColor: '#166534',
    primaryColor: '#40c057',
  },
  {
    id: 'orange',
    label: 'Biolume Amber',
    description: 'Mantine v10 OKLCH orange',
    topbarColor: '#c2410c',
    primaryColor: '#fd7e14',
  },
  {
    id: 'pink',
    label: 'Coral Rose',
    description: 'Mantine v10 OKLCH pink',
    topbarColor: '#9d174d',
    primaryColor: '#e64980',
  },
];

export const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  menuMode: 'static',
  colorScheme: 'light',
  theme: 'benthic',
  topbarStyle: 'brand',
  scale: 14,
  radius: 'md',
};

export interface CreateBenthicThemeOptions {
  preset?: ThemePreset;
  scale?: number;
  radius?: BenthicRadius;
  overrides?: MantineThemeOverride;
}

export function createBenthicTheme({
  preset = 'benthic',
  scale = 14,
  radius = 'md',
  overrides,
}: CreateBenthicThemeOptions = {}): MantineThemeOverride {
  const clampedScale = Math.min(16, Math.max(12, scale));
  const mantineScale = Number((clampedScale / 14).toFixed(4));

  return createTheme({
    primaryColor: preset,
    primaryShade: { light: 6, dark: 5 },
    autoContrast: true,
    luminanceThreshold: 0.25,
    defaultRadius: radius,
    scale: mantineScale,
    fontFamily:
      'var(--font-sans, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)',
    fontFamilyMonospace:
      'var(--font-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace)',
    colors: {
      benthic: BENTHIC_COLOR_TUPLE,
      ...(overrides?.colors ?? {}),
    },
    components: {
      Card: {
        defaultProps: {
          withBorder: true,
          shadow: 'xs',
        },
      },
      Paper: {
        defaultProps: {
          withBorder: true,
        },
      },
      Button: {
        defaultProps: {
          fw: 500,
        },
      },
      NavLink: {
        styles: {
          root: {
            borderRadius: 'var(--mantine-radius-default)',
          },
        },
      },
      ...(overrides?.components ?? {}),
    },
    ...overrides,
  });
}
