import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { getCspMode, requireNonce } from '../csp';
import React from 'react';
import {
  BenthicColorSchemeScript,
  DEFAULT_STORAGE_KEY,
  getBenthicHtmlProps,
  normalizeLayoutConfig,
} from '@nattawut-su/theme-benthic/server';
import { ShowcaseProviders } from './showcase-providers';
import './globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Benthic Next.js Theme Showcase',
  description: 'Next.js 16 + Mantine v10 alpha + Tailwind CSS v4 showcase powered by @nattawut-su/theme-benthic',
  icons: {
    icon: '/favicon.ico',
  },
};

function readInitialConfigFromCookie(rawCookie: string | undefined) {
  if (!rawCookie) return normalizeLayoutConfig(null);
  try {
    return normalizeLayoutConfig(JSON.parse(decodeURIComponent(rawCookie)));
  } catch {
    return normalizeLayoutConfig(null);
  }
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = getCspMode() === 'off' ? undefined : requireNonce((await headers()).get('x-nonce'));
  const cookieStore = await cookies();
  const initialConfig = readInitialConfigFromCookie(cookieStore.get(DEFAULT_STORAGE_KEY)?.value);

  return (
    <html lang="en" {...getBenthicHtmlProps(initialConfig)}>
      <head>
        <BenthicColorSchemeScript
          nonce={nonce}
          defaultColorScheme={initialConfig.colorScheme}
          defaultTheme={initialConfig.theme}
          defaultTopbarStyle={initialConfig.topbarStyle}
        />
      </head>
      <body>
        <ShowcaseProviders nonce={nonce} initialConfig={initialConfig}>
          {children}
        </ShowcaseProviders>
      </body>
    </html>
  );
}
