'use client';

import React, { useMemo } from 'react';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next';
import {
  DEFAULT_STORAGE_KEY,
  type BenthicConfigStorage,
  type LayoutConfig,
} from '@nattawut-su/theme-benthic';

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function readLayoutCookie(name: string): Partial<LayoutConfig> | null {
  if (typeof document === 'undefined') return null;
  try {
    const prefix = `${name}=`;
    const pair = document.cookie.split('; ').find((entry) => entry.startsWith(prefix));
    if (!pair) return null;
    const raw = decodeURIComponent(pair.slice(prefix.length));
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Partial<LayoutConfig>) : null;
  } catch {
    return null;
  }
}

function writeLayoutCookie(name: string, config: LayoutConfig) {
  if (typeof document === 'undefined') return;
  try {
    const value = encodeURIComponent(JSON.stringify(config));
    document.cookie = `${name}=${value}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax`;
  } catch {
    // ignore cookie errors
  }
}

function clearLayoutCookie(name: string) {
  if (typeof document === 'undefined') return;
  try {
    document.cookie = `${name}=; path=/; max-age=0; samesite=lax`;
  } catch {
    // ignore cookie errors
  }
}

export function ShowcaseProviders({
  children,
  initialConfig,
  nonce,
}: Readonly<{
  children: React.ReactNode;
  initialConfig: LayoutConfig;
  nonce?: string;
}>) {
  const cookieStorage = useMemo<BenthicConfigStorage>(
    () => ({
      load() {
        return readLayoutCookie(DEFAULT_STORAGE_KEY) ?? initialConfig;
      },
      save(config) {
        writeLayoutCookie(DEFAULT_STORAGE_KEY, config);
        try {
          window.localStorage.setItem(DEFAULT_STORAGE_KEY, JSON.stringify(config));
        } catch {
          // ignore storage errors
        }
      },
      remove() {
        clearLayoutCookie(DEFAULT_STORAGE_KEY);
        try {
          window.localStorage.removeItem(DEFAULT_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
      },
    }),
    [initialConfig]
  );

  return (
    <BenthicProvider
      nonce={nonce}
      defaultConfig={initialConfig}
      configStorage={cookieStorage}
    >
      {children}
    </BenthicProvider>
  );
}
