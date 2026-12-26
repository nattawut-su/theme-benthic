import React from 'react';
import { AppConfig } from '@nack/theme-benthic';

export default function FullPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <AppConfig simple />
    </>
  );
}
