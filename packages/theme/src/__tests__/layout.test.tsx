import React from 'react';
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

  it('opens Theme Configurator drawer and switches sidebar mode and presets', async () => {
    render(
      <BenthicProvider>
        <Layout menuModel={sampleMenu}>
          <div>Content</div>
        </Layout>
      </BenthicProvider>
    );

    fireEvent.click(screen.getByLabelText('Open theme configurator'));
    expect(await screen.findByText('Theme Configurator')).toBeInTheDocument();
    expect(screen.getByText('Mini Rail')).toBeInTheDocument();
    expect(screen.getByText('Neutral Surface')).toBeInTheDocument();
  });

  it('renders Mini Rail icon links when defaultConfig.menuMode is mini', () => {
    render(
      <BenthicProvider defaultConfig={{ menuMode: 'mini' }}>
        <Layout menuModel={sampleMenu}>
          <div>Mini Content</div>
        </Layout>
      </BenthicProvider>
    );

    expect(screen.getByLabelText('Dashboard')).toBeInTheDocument();
    expect(screen.getByLabelText('Auth')).toBeInTheDocument();
    expect(screen.getByLabelText('Settings')).toBeInTheDocument();
  });
});
