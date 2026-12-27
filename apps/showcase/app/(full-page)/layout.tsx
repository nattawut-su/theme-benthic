import React from 'react';
import { AppConfig } from '@nattawut-su/theme-benthic';

export default function FullPageLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {children}
      <AppConfig simple />
    </>
  );
}
