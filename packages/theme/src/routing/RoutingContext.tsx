'use client';

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { linkRel, validDestination, warnRejectedDestination } from './destination';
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

function protectLink(Link: BenthicRouter['Link']) {
  return function CheckedLink({ href, replace, ...props }: BenthicLinkProps) {
    if (!validDestination(href, 'to')) {
      warnRejectedDestination();
      return <a {...props} aria-disabled="true" tabIndex={-1} onClick={undefined} />;
    }
    return <Link {...props} href={href} replace={replace} rel={linkRel(props.target, props.rel)} />;
  };
}

function protectNavigation(navigate: BenthicRouter['navigate']): BenthicRouter['navigate'] {
  return (to, options) => {
    if (!validDestination(to, 'to')) return warnRejectedDestination();
    navigate(to, options);
  };
}

const browserRouter = { pathname: '/', navigate: protectNavigation(navigate), Link: protectLink(BrowserLink) };
const RoutingContext = createContext<BenthicRouter>(browserRouter);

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
  const router = useMemo(() => ({ ...browserRouter, pathname }), [pathname]);
  return <RoutingContext.Provider value={router}>{children}</RoutingContext.Provider>;
}

export function RoutingProvider({ router, children }: Readonly<{ router?: BenthicRouter; children: ReactNode }>) {
  const adapterLink = router?.Link;
  const Link = useMemo(() => adapterLink && protectLink(adapterLink), [adapterLink]);
  const checked = useMemo(
    () =>
      router &&
      Link && {
        pathname: router.pathname,
        navigate: protectNavigation(router.navigate),
        Link,
      },
    [router, Link]
  );
  if (!checked) return <BrowserRoutingProvider>{children}</BrowserRoutingProvider>;
  return <RoutingContext.Provider value={checked}>{children}</RoutingContext.Provider>;
}

export function useRouting() {
  return useContext(RoutingContext);
}

export function RoutingLink(props: Readonly<BenthicLinkProps>) {
  const { Link } = useRouting();
  return <Link {...props} />;
}
