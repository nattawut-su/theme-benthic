import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Home, Lock, Settings } from 'lucide-react';
import { BenthicProvider } from '@/layout/context/layoutcontext';
import Layout from '@/layout/layout';
import type { AppMenuItem } from '@/types/layout';

const sampleMenu: AppMenuItem[] = [
  {
    label: 'Main',
    items: [
      { label: 'Dashboard', icon: <Home size={16} />, to: '/' },
      {
        label: 'Auth',
        icon: <Lock size={16} />,
        items: [{ label: 'Login', to: '/auth/login' }],
      },
      { label: 'Settings', icon: <Settings size={16} />, to: '/settings', badge: 'NEW' },
    ],
  },
];

describe('Layout Shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders brand, custom topbar slots, sidebar menu, and main content', () => {
    render(
      <BenthicProvider>
        <Layout
          brandName="BENTHIC TEST"
          menuModel={sampleMenu}
          topbarActions={<button type="button">Custom Action</button>}
          userMenu={<button type="button">User Menu</button>}
        >
          <div>Main Page Content</div>
        </Layout>
      </BenthicProvider>
    );

    expect(screen.getAllByText('BENTHIC TEST').length).toBeGreaterThan(0);
    expect(screen.getByText('Main Page Content')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Custom Action')).toBeInTheDocument();
    expect(screen.getByText('User Menu')).toBeInTheDocument();
  });

  it('opens Theme Configurator drawer and switches menu type and presets', async () => {
    render(
      <BenthicProvider>
        <Layout menuModel={sampleMenu}>
          <div>Content</div>
        </Layout>
      </BenthicProvider>
    );

    fireEvent.click(screen.getByLabelText('Open theme configurator'));
    expect(await screen.findByText('Theme Configurator')).toBeInTheDocument();
    expect(screen.getByText('Menu Type')).toBeInTheDocument();
    expect(screen.getByText('Static')).toBeInTheDocument();
    expect(screen.getByText('Overlay')).toBeInTheDocument();
    expect(screen.getByText('Slim')).toBeInTheDocument();
    expect(screen.getByText('Slim+')).toBeInTheDocument();
    expect(screen.getByText('Horizontal')).toBeInTheDocument();
    expect(screen.getByText('Inline')).toBeInTheDocument();
    expect(screen.getByText('Neutral Surface')).toBeInTheDocument();
  });

  it('renders Slim icon links when defaultConfig.menuMode is slim', () => {
    render(
      <BenthicProvider defaultConfig={{ menuMode: 'slim' }}>
        <Layout menuModel={sampleMenu}>
          <div>Slim Content</div>
        </Layout>
      </BenthicProvider>
    );

    expect(screen.getByLabelText('Dashboard')).toBeInTheDocument();
    expect(screen.getByLabelText('Auth')).toBeInTheDocument();
    expect(screen.getByLabelText('Settings')).toBeInTheDocument();
  });

  it('renders Slim+ icon and visible label when defaultConfig.menuMode is slim-plus', () => {
    render(
      <BenthicProvider defaultConfig={{ menuMode: 'slim-plus' }}>
        <Layout menuModel={sampleMenu}>
          <div>Slim Plus Content</div>
        </Layout>
      </BenthicProvider>
    );

    const dashboardLink = screen.getByLabelText('Dashboard');
    expect(dashboardLink).toBeInTheDocument();
    expect(dashboardLink).toHaveTextContent('Dashboard');
    expect(screen.getByLabelText('Auth')).toHaveTextContent('Auth');
    expect(screen.getByLabelText('Settings')).toHaveTextContent('Settings');
  });

  it('renders Horizontal menu bar under topbar when defaultConfig.menuMode is horizontal', () => {
    render(
      <BenthicProvider defaultConfig={{ menuMode: 'horizontal' }}>
        <Layout menuModel={sampleMenu}>
          <div>Horizontal Content</div>
        </Layout>
      </BenthicProvider>
    );

    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(mainNav).toHaveClass('benthic-horizontal-bar');
    expect(mainNav).toHaveTextContent('Main');
  });

  it('renders Inline menu inside topbar for flat and grouped items when defaultConfig.menuMode is inline', () => {
    const flatMenu: AppMenuItem[] = [
      { label: 'Debts', to: '/' },
      { label: 'Dashboard', to: '/dashboard' },
      {
        label: 'Reports',
        items: [{ label: 'Monthly', to: '/reports/monthly' }],
      },
    ];

    render(
      <BenthicProvider defaultConfig={{ menuMode: 'inline' }}>
        <Layout menuModel={flatMenu}>
          <div>Inline Content</div>
        </Layout>
      </BenthicProvider>
    );

    const mainNav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(mainNav).toHaveClass('benthic-inline-nav');
    expect(mainNav).toHaveTextContent('Debts');
    expect(mainNav).toHaveTextContent('Dashboard');
    expect(mainNav).toHaveTextContent('Reports');
  });
});
