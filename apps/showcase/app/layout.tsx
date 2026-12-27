import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { getCspMode, requireNonce } from '../csp';
import React from 'react';
import { BenthicColorSchemeScript, mantineHtmlProps } from '@nattawut-su/theme-benthic/server';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next';
import './globals.css';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Benthic Next.js Theme Showcase',
  description: 'Next.js 16 + Mantine v10 alpha + Tailwind CSS v4 showcase powered by @nattawut-su/theme-benthic',
  icons: {
    icon: '/favicon.ico',
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = getCspMode() === 'off' ? undefined : requireNonce((await headers()).get('x-nonce'));
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <BenthicColorSchemeScript nonce={nonce} defaultColorScheme="light" />
      </head>
      <body>
        <BenthicProvider nonce={nonce}>{children}</BenthicProvider>
      </body>
    </html>
  );
}
