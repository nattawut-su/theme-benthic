import type { Metadata } from 'next';
import React from 'react';
import { BenthicColorSchemeScript, mantineHtmlProps } from '@nattawut-su/theme-benthic/server';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Benthic Next.js Theme Showcase',
  description: 'Next.js 16 + Mantine v10 alpha + Tailwind CSS v4 showcase powered by @nattawut-su/theme-benthic',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <BenthicColorSchemeScript defaultColorScheme="light" />
      </head>
      <body>
        <BenthicProvider>{children}</BenthicProvider>
      </body>
    </html>
  );
}
