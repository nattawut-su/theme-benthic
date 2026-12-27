import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BenthicProvider,
  Layout,
  useLayout,
  useRouting,
  type AppMenuItem,
  type BenthicLinkProps,
} from '@nattawut-su/theme-benthic';
import { BenthicProvider as NextProvider } from '../next';

const next = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => '/inbox', useRouter: () => next }));
vi.mock('next/link', () => ({ default: TestLink }));

function TestLink({ replace, ...props }: Readonly<BenthicLinkProps>) {
  return <a {...props} data-router={replace ? 'replace' : 'push'} />;
}

const menu: AppMenuItem[] = [
  {
    label: 'Main',
    items: [
      { label: 'Home', to: '/' },
      { label: 'Inbox', to: '/inbox', replaceUrl: true },
      { label: 'External', url: 'https://example.org', target: '_blank' },
    ],
  },
];

function State() {
  const { pathname, navigate } = useRouting();
  const { layoutState } = useLayout();
  return (
    <button onClick={() => navigate('/', { replace: true })}>
      {pathname} {layoutState.mobileMenuOpened || layoutState.overlayMenuActive ? 'open' : 'closed'}
    </button>
  );
}

const shell = (
  <Layout menuModel={menu}>
    <State />
  </Layout>
);

describe('routing', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('uses native links and tracks browser history without a router', () => {
    render(<BenthicProvider>{shell}</BenthicProvider>);
    const link = screen.getByRole('link', { name: 'Inbox' });
    expect(link).toHaveAttribute('href', '/inbox');
    expect(link).not.toHaveAttribute('replace');
    act(() => {
      window.history.pushState({}, '', '/inbox?tab=all');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(link).toHaveAttribute('data-active');
    expect(screen.getByText('/inbox closed')).toBeInTheDocument();
  });

  it.each([800, 1440])('closes open menus on route changes at %i px', (width) => {
    const original = window.innerWidth;
    window.innerWidth = width;
    try {
      const view = (pathname: string) => (
        <BenthicProvider
          defaultConfig={{ menuMode: 'overlay' }}
          router={{ pathname, navigate: vi.fn(), Link: TestLink }}
        >
          {shell}
        </BenthicProvider>
      );
      const { rerender } = render(view('/'));
      fireEvent.click(screen.getByLabelText('Toggle Menu'));
      expect(screen.getByText('/ open')).toBeInTheDocument();
      rerender(view('/inbox'));
      expect(screen.getByText('/inbox closed')).toBeInTheDocument();
    } finally {
      window.innerWidth = original;
    }
  });

  it('shares the Next adapter with the core shell and routes Spotlight actions', async () => {
    render(<NextProvider>{shell}</NextProvider>);
    const link = screen.getByRole('link', { name: 'Inbox' });
    expect(link).toHaveAttribute('data-router', 'replace');
    expect(link).toHaveAttribute('data-active');
    expect(screen.getByRole('link', { name: 'External' })).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', { name: 'External' })).not.toHaveAttribute('data-router');
    expect(screen.getByRole('link', { name: /BENTHIC/ })).toHaveAttribute('data-router', 'push');
    fireEvent.click(screen.getByText('/inbox closed'));
    expect(next.replace).toHaveBeenCalledWith('/');
    fireEvent.click(screen.getByLabelText('Open quick search'));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByText('Home'));
    expect(next.push).toHaveBeenCalledWith('/');
  });
});
