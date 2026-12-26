import { describe, expect, it } from 'vitest';
import {
  BENTHIC_COLOR_TUPLE,
  BENTHIC_THEME_PRESETS,
  createBenthicTheme,
} from '@/theme/presets';

describe('createBenthicTheme', () => {
  it('creates default benthic theme with 10-shade OKLCH color tuple and autoContrast', () => {
    const theme = createBenthicTheme();
    expect(theme.primaryColor).toBe('benthic');
    expect(theme.autoContrast).toBe(true);
    expect(theme.defaultRadius).toBe('md');
    expect(theme.scale).toBe(1);
    expect(theme.colors?.benthic).toHaveLength(10);
    expect(theme.colors?.benthic).toEqual(BENTHIC_COLOR_TUPLE);
  });

  it('applies preset, radius, and clamped scale options', () => {
    const theme = createBenthicTheme({
      preset: 'indigo',
      radius: 'lg',
      scale: 16,
    });
    expect(theme.primaryColor).toBe('indigo');
    expect(theme.defaultRadius).toBe('lg');
    expect(theme.scale).toBeCloseTo(16 / 14, 3);
  });

  it('clamps out-of-range scales to 12..16', () => {
    const small = createBenthicTheme({ scale: 8 });
    const large = createBenthicTheme({ scale: 24 });
    expect(small.scale).toBeCloseTo(12 / 14, 3);
    expect(large.scale).toBeCloseTo(16 / 14, 3);
  });

  it('exposes all 6 configured presets', () => {
    expect(BENTHIC_THEME_PRESETS.map((p) => p.id)).toEqual([
      'benthic',
      'teal',
      'indigo',
      'green',
      'orange',
      'pink',
    ]);
  });
});
