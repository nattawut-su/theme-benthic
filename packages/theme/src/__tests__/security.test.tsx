import { fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { BenthicProvider, Layout, useLayout, useRouting, type BenthicLinkProps } from '@nattawut-su/theme-benthic';
import { BenthicProvider as NextProvider } from '../next';
import { validDestination } from '../routing/destination';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push }) }));
vi.mock('next/link', () => ({ default: TestLink }));
function TestLink({ href }: Readonly<BenthicLinkProps>) {
  return <a href={href} />;
}

it('separates internal paths from absolute web URLs', () => {
  for (const path of ['/', '/dashboard', '/users?id=1', '/settings#profile']) {
    expect(validDestination(path, 'to')).toBe(true);
    expect(validDestination(path, 'url')).toBe(false);
  }
  // eslint-disable-next-line sonarjs/no-clear-text-protocols -- Intranet HTTP is part of the supported URL contract.
  for (const url of ['http://intranet.local', 'https://example.com', 'http://localhost:8080/a']) {
    expect(validDestination(url, 'url')).toBe(true);
    expect(validDestination(url, 'to')).toBe(false);
  }
  for (const value of [
    null,
    1,
    '',
    '//example.com',
    '/\\evil',
    '/bad\npath',
    '/..//bad',
    'https:///bad',
    'https://@host',
    'https://a:b@host',
    'https://bad host',
    'javascript:x',
    'data:x',
    'vbscript:x',
    'file:///a',
    'blob:x',
  ]) {
    expect(validDestination(value, 'to')).toBe(false);
    expect(validDestination(value, 'url')).toBe(false);
  }
});

function Probe() {
  const { navigate, Link } = useRouting();
  return (
    <>
      <button onClick={() => navigate('//example.org')}>Try</button>
      <Link href="javascript:bad()">Invalid</Link>
      <Link href="/safe" target="_BLANK" rel="opener nofollow">
        Safe
      </Link>
    </>
  );
}

it.each(['browser', 'custom', 'next'])('guards %s routing', (kind) => {
  const navigate = vi.fn();
  render(
    kind === 'next' ? (
      <NextProvider>
        <Probe />
      </NextProvider>
    ) : (
      <BenthicProvider router={kind === 'custom' ? { pathname: '/', navigate, Link: TestLink } : undefined}>
        <Probe />
      </BenthicProvider>
    )
  );
  fireEvent.click(screen.getByText('Try'));
  expect(navigate).not.toHaveBeenCalled();
  expect(push).not.toHaveBeenCalled();
  expect(screen.getByText('Invalid')).not.toHaveAttribute('href');
  if (kind === 'browser') expect(screen.getByText('Safe')).toHaveAttribute('rel', 'nofollow noopener noreferrer');
});

it.each(['static', 'overlay', 'slim', 'slim-plus', 'horizontal', 'inline'] as const)(
  'disables unsafe destinations in %s',
  async (menuMode) => {
    const command = vi.fn();
    const bad = { label: 'Blocked', to: '//invalid', command };
    const model = [
      bad,
      {
        label: 'Group',
        items: [
          { label: 'Nested', url: 'javascript:bad()', command },
          { label: 'Allowed', to: '/safe' },
        ],
      },
    ];
    render(
      <BenthicProvider configStorage={null} defaultConfig={{ menuMode }}>
        <Layout menuModel={model}>
          <span />
        </Layout>
      </BenthicProvider>
    );
    const blocked = (screen.queryAllByLabelText('Blocked')[0] ?? screen.getAllByText('Blocked')[0]).closest(
      'button,a,[aria-disabled],[data-disabled]'
    )!;
    expect(blocked).not.toHaveAttribute('href');
    expect(blocked.matches(':disabled,[aria-disabled=true],[data-disabled]')).toBe(true);
    fireEvent.keyDown(blocked, { key: 'Enter' });
    fireEvent.click(blocked);
    if (menuMode === 'horizontal' || menuMode === 'inline') {
      fireEvent.click(screen.getAllByText('Group')[0]);
    }
    if (menuMode !== 'slim' && menuMode !== 'slim-plus') {
      const nested = (await screen.findAllByText('Nested'))[0];
      expect(nested.closest('a[href]')).toBeNull();
      fireEvent.click(nested);
    }
    expect(command).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText('Open quick search'));
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByText('Allowed')).toBeInTheDocument();
    expect(dialog.queryByText(/Blocked|Nested/)).toBeNull();
  }
);

function Config() {
  const { layoutConfig, isConfigLoading } = useLayout();
  return <output>{isConfigLoading ? '' : JSON.stringify(layoutConfig)}</output>;
}
it.each([11, 17, '14', null])('rejects invalid storage values including scale %s', async (scale) => {
  const storage = {
    load: () =>
      JSON.parse(
        JSON.stringify({ scale, theme: 'unknown', radius: 'xxl', menuMode: 42, colorScheme: false, topbarStyle: [] })
      ),
    save: vi.fn(),
  };
  render(
    <BenthicProvider configStorage={storage}>
      <Config />
    </BenthicProvider>
  );
  await waitFor(() =>
    expect(JSON.parse(screen.getByRole('status').textContent!)).toEqual({
      theme: 'benthic',
      radius: 'md',
      menuMode: 'static',
      colorScheme: 'light',
      topbarStyle: 'brand',
      scale: 14,
    })
  );
});
