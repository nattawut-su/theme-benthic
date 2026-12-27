import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BenthicColorSchemeScript,
  DEFAULT_STORAGE_KEY,
  getBenthicHtmlProps,
} from '@/server';

function getBenthicScriptContent(element: React.ReactElement): string {
  const html = renderToStaticMarkup(element);
  const container = document.createElement('div');
  container.innerHTML = html;
  const script = container.querySelector('script[data-benthic-script="true"]');
  if (!script || script.textContent == null) {
    throw new Error('Expected data-benthic-script element to be rendered');
  }
  return script.textContent;
}

function executeBenthicScript(element: React.ReactElement) {
  const code = getBenthicScriptContent(element);
  // Execute the SSR-rendered pre-hydration script in a fresh VM context bound to the test DOM.
  // eslint-disable-next-line sonarjs/code-eval
  vm.runInNewContext(code, { window, document });
}

describe('getBenthicHtmlProps', () => {
  it('returns default Benthic and Mantine HTML attributes', () => {
    expect(getBenthicHtmlProps()).toEqual({
      suppressHydrationWarning: true,
      'data-mantine-color-scheme': 'light',
      'data-theme-preset': 'benthic',
      'data-topbar-style': 'brand',
    });
  });

  it('applies custom theme, topbarStyle, and dark colorScheme', () => {
    expect(
      getBenthicHtmlProps({
        theme: 'indigo',
        topbarStyle: 'surface',
        colorScheme: 'dark',
      })
    ).toEqual({
      suppressHydrationWarning: true,
      'data-mantine-color-scheme': 'dark',
      'data-theme-preset': 'indigo',
      'data-topbar-style': 'surface',
    });
  });

  it('keeps Mantine default data-mantine-color-scheme when colorScheme is auto', () => {
    expect(
      getBenthicHtmlProps({
        theme: 'teal',
        colorScheme: 'auto',
      })
    ).toEqual({
      suppressHydrationWarning: true,
      'data-mantine-color-scheme': 'light',
      'data-theme-preset': 'teal',
      'data-topbar-style': 'brand',
    });
  });

  it('normalizes invalid values to safe defaults', () => {
    expect(
      getBenthicHtmlProps({
        theme: 'unknown' as never,
        topbarStyle: 'invalid' as never,
      })
    ).toEqual({
      suppressHydrationWarning: true,
      'data-mantine-color-scheme': 'light',
      'data-theme-preset': 'benthic',
      'data-topbar-style': 'brand',
    });
  });
});

describe('BenthicColorSchemeScript', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme-preset');
    document.documentElement.removeAttribute('data-topbar-style');
    document.documentElement.removeAttribute('data-mantine-color-scheme');
    vi.restoreAllMocks();
  });

  it('applies default theme and topbarStyle without reading localStorage when fully locked', () => {
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem');
    window.localStorage.setItem(
      DEFAULT_STORAGE_KEY,
      JSON.stringify({ theme: 'pink', topbarStyle: 'brand' })
    );

    executeBenthicScript(
      <BenthicColorSchemeScript
        defaultTheme="indigo"
        defaultTopbarStyle="surface"
        lockedConfig
      />
    );

    expect(getItemSpy).not.toHaveBeenCalled();
    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('indigo');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');
  });

  it('derives forceColorScheme when lockedConfig locks colorScheme', () => {
    const html = renderToStaticMarkup(
      <BenthicColorSchemeScript defaultColorScheme="dark" lockedConfig={{ colorScheme: true }} />
    );
    expect(html).toContain('data-mantine-color-scheme');
    expect(html).toContain('dark');
    expect(html).not.toContain('prefers-color-scheme');
  });

  it('respects partial lock: locks theme while reading topbarStyle from localStorage', () => {
    window.localStorage.setItem(
      DEFAULT_STORAGE_KEY,
      JSON.stringify({ theme: 'orange', topbarStyle: 'surface' })
    );

    executeBenthicScript(
      <BenthicColorSchemeScript
        defaultTheme="indigo"
        defaultTopbarStyle="brand"
        lockedConfig={{ theme: true }}
      />
    );

    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('indigo');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');
  });

  it('respects partial lock: locks topbarStyle while reading theme from localStorage', () => {
    window.localStorage.setItem(
      DEFAULT_STORAGE_KEY,
      JSON.stringify({ theme: 'green', topbarStyle: 'brand' })
    );

    executeBenthicScript(
      <BenthicColorSchemeScript
        defaultTheme="indigo"
        defaultTopbarStyle="surface"
        lockedConfig={{ topbarStyle: true }}
      />
    );

    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('green');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');
  });

  it('reads dynamic user preferences from default and custom storageKey', () => {
    window.localStorage.setItem(
      DEFAULT_STORAGE_KEY,
      JSON.stringify({ theme: 'teal', topbarStyle: 'surface' })
    );

    executeBenthicScript(<BenthicColorSchemeScript defaultTheme="benthic" defaultTopbarStyle="brand" />);

    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('teal');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');

    window.localStorage.setItem(
      'custom-layout-key',
      JSON.stringify({ theme: 'pink', topbarStyle: 'brand' })
    );

    executeBenthicScript(
      <BenthicColorSchemeScript
        storageKey="custom-layout-key"
        defaultTheme="indigo"
        defaultTopbarStyle="surface"
      />
    );

    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('pink');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('brand');
  });

  it('falls back safely on invalid values, malformed JSON, non-object JSON, and storage errors', () => {
    window.localStorage.setItem(
      DEFAULT_STORAGE_KEY,
      JSON.stringify({ theme: 'not-a-preset', topbarStyle: 'not-a-style' })
    );
    executeBenthicScript(
      <BenthicColorSchemeScript defaultTheme="indigo" defaultTopbarStyle="surface" />
    );
    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('indigo');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');

    window.localStorage.setItem(DEFAULT_STORAGE_KEY, '{broken-json');
    executeBenthicScript(
      <BenthicColorSchemeScript defaultTheme="green" defaultTopbarStyle="brand" />
    );
    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('green');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('brand');

    window.localStorage.setItem(DEFAULT_STORAGE_KEY, '"string"');
    executeBenthicScript(
      <BenthicColorSchemeScript defaultTheme="orange" defaultTopbarStyle="surface" />
    );
    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('orange');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');

    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    executeBenthicScript(
      <BenthicColorSchemeScript defaultTheme="teal" defaultTopbarStyle="surface" />
    );
    expect(document.documentElement.getAttribute('data-theme-preset')).toBe('teal');
    expect(document.documentElement.getAttribute('data-topbar-style')).toBe('surface');
  });

  it('escapes closing script sequences in storageKey', () => {
    const code = getBenthicScriptContent(
      <BenthicColorSchemeScript storageKey="</script><script>alert(1)</script>" />
    );
    expect(code).not.toContain('</script>');
    expect(code).toContain('\\u003c/script>');
  });
});
