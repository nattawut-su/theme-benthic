'use client';

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import type { BenthicLinkProps, BenthicRouter } from './types';

const navigate: BenthicRouter['navigate'] = (to, options) => {
  if (options?.replace) window.location.replace(to);
  else window.location.assign(to);
};

function BrowserLink({ href, replace, onClick, ...props }: Readonly<BenthicLinkProps>) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (
          replace &&
          !event.defaultPrevented &&
          event.button === 0 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.shiftKey &&
          !event.altKey &&
          (!props.target || props.target === '_self') &&
          !event.currentTarget.hasAttribute('download')
        ) {
          event.preventDefault();
          navigate(href, { replace: true });
        }
      }}
    />
  );
}

const RoutingContext = createContext<BenthicRouter>({ pathname: '/', navigate, Link: BrowserLink });

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
}

function BrowserRoutingProvider({ children }: Readonly<{ children: ReactNode }>) {
  const pathname = useSyncExternalStore(
    subscribe,
    () => window.location.pathname,
    () => '/'
  );
  const router = useMemo(() => ({ pathname, navigate, Link: BrowserLink }), [pathname]);
  return <RoutingContext.Provider value={router}>{children}</RoutingContext.Provider>;
}

export function RoutingProvider({
  router,
  children,
}: Readonly<{ router?: BenthicRouter; children: ReactNode }>) {
  if (!router) return <BrowserRoutingProvider>{children}</BrowserRoutingProvider>;
  return <RoutingContext.Provider value={router}>{children}</RoutingContext.Provider>;
}

export function useRouting() {
  return useContext(RoutingContext);
}

export function RoutingLink(props: Readonly<BenthicLinkProps>) {
  const { Link } = useRouting();
  return <Link {...props} />;
}
