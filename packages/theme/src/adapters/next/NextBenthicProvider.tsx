'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BenthicProvider as CoreProvider,
  type BenthicProviderProps as CoreProviderProps,
  type BenthicRouter,
} from '@nattawut-su/theme-benthic';

export type BenthicProviderProps = Omit<CoreProviderProps, 'router'>;

export function BenthicProvider(props: Readonly<BenthicProviderProps>) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const adapter = useMemo<BenthicRouter>(
    () => ({
      pathname,
      Link,
      navigate(to, options) {
        if (options?.replace) router.replace(to);
        else router.push(to);
      },
    }),
    [pathname, router]
  );

  return <CoreProvider {...props} router={adapter} />;
}
