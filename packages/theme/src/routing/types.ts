import type { ComponentPropsWithRef, ComponentType } from 'react';

export interface BenthicLinkProps extends ComponentPropsWithRef<'a'> {
  href: string;
  replace?: boolean;
}

export interface BenthicRouter {
  pathname: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
  Link: ComponentType<BenthicLinkProps>;
}
