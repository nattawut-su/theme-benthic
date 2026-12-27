import type { ComponentPropsWithRef, ComponentType } from 'react';

/** Anchor props passed to the custom `BenthicRouter.Link` component. */
export interface BenthicLinkProps extends ComponentPropsWithRef<'a'> {
  href: string;
  replace?: boolean;
}

/** Framework-agnostic router adapter passed to `<BenthicProvider router={...} />` in SPA apps (e.g. React Router). */
export interface BenthicRouter {
  /** Current route pathname without query string or hash. */
  pathname: string;
  /** Programmatic navigation handler supporting optional `replace`. */
  navigate: (to: string, options?: { replace?: boolean }) => void;
  /** Stable Link component forwarding anchor props (`href`, `replace`, `ref`, `target`, `onClick`). */
  Link: ComponentType<BenthicLinkProps>;
}
