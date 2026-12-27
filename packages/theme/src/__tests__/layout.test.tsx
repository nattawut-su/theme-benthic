import { describe, expect, it, beforeEach, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { spotlight } from '@mantine/spotlight';
import { Home, Lock, Settings } from 'lucide-react';
import { BenthicProvider } from '@/layout/context/layoutcontext';
import Layout from '@/layout/layout';
import type { AppMenuItem, BenthicConfigStorage, LayoutConfig } from '@/types/layout';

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

  it('opens Theme Configurator drawer in auto mode without Save/Discard buttons', async () => {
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
    expect(screen.queryByRole('button', { name: 'Save Changes' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Discard' })).not.toBeInTheDocument();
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

  it('supports manual save mode UI in AppConfig with Save Changes, Discard, error feedback, and Topbar indicator', async () => {
    const save = vi
      .fn<(cfg: LayoutConfig) => Promise<void>>()
      .mockRejectedValueOnce(new Error('Server unavailable'))
      .mockResolvedValueOnce(undefined);
    const storage: BenthicConfigStorage = {
      load: () => null,
      save,
    };

    const { container } = render(
      <BenthicProvider configStorage={storage} configSaveMode="manual">
        <Layout menuModel={sampleMenu}>
          <div>Manual Mode Content</div>
        </Layout>
      </BenthicProvider>
    );

    fireEvent.click(screen.getByLabelText('Open theme configurator'));
    expect(await screen.findByText('Theme Configurator')).toBeInTheDocument();

    const saveBtn = screen.getByRole('button', { name: 'Save Changes' });
    expect(saveBtn).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Discard' })).not.toBeInTheDocument();

    // Change preset & scale in drawer
    fireEvent.click(screen.getByText('Reef Teal'));
    fireEvent.click(screen.getByLabelText('Increase scale'));

    expect(save).not.toHaveBeenCalled();
    expect(saveBtn).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Discard' })).toBeInTheDocument();
    expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
    expect(container.querySelector('[data-unsaved-indicator="true"]')).toBeInTheDocument();

    // Discard reverts draft
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(saveBtn).toBeDisabled();
    expect(container.querySelector('[data-unsaved-indicator="true"]')).not.toBeInTheDocument();

    // Edit again and click Save -> first call fails
    fireEvent.click(screen.getByText('Reef Teal'));
    await act(async () => {
      fireEvent.click(saveBtn);
    });

    expect(await screen.findByRole('alert')).toHaveTextContent('Server unavailable');
    expect(saveBtn).toBeEnabled();

    // Retry Save -> succeeds
    await act(async () => {
      fireEvent.click(saveBtn);
    });

    await waitFor(() => {
      expect(save).toHaveBeenCalledTimes(2);
      expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ theme: 'teal' }));
      expect(saveBtn).toBeDisabled();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  it('hides config, color scheme, mobile more menu, and spotlight theme actions when configLocked is true', async () => {
    render(
      <BenthicProvider
        defaultConfig={{ theme: 'indigo', colorScheme: 'light' }}
        configLocked
      >
        <Layout menuModel={sampleMenu} enableSpotlight>
          <div>Locked Content</div>
        </Layout>
      </BenthicProvider>
    );

    expect(screen.queryByLabelText('Open theme configurator')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Toggle color scheme')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('More actions')).not.toBeInTheDocument();

    act(() => {
      spotlight.open();
    });

    expect(
      await screen.findByPlaceholderText('Search pages, components, or theme actions...')
    ).toBeInTheDocument();
    expect(screen.queryByText('Theme & Workspace')).not.toBeInTheDocument();
    expect(screen.queryByText('Open Theme Configurator')).not.toBeInTheDocument();
    expect(screen.queryByText('Switch to Dark Mode')).not.toBeInTheDocument();

    act(() => {
      spotlight.close();
    });
  });

  it('hides only locked sections in AppConfig when partial configLocked is configured', async () => {
    render(
      <BenthicProvider
        defaultConfig={{ theme: 'indigo', topbarStyle: 'brand' }}
        configLocked={{ theme: true, topbarStyle: true }}
      >
        <Layout menuModel={sampleMenu}>
          <div>Partial Lock Content</div>
        </Layout>
      </BenthicProvider>
    );

    fireEvent.click(screen.getByLabelText('Open theme configurator'));
    expect(await screen.findByText('Theme Configurator')).toBeInTheDocument();

    expect(screen.getByText('UI Scale')).toBeInTheDocument();
    expect(screen.getByText('Border Radius')).toBeInTheDocument();
    expect(screen.getByText('Menu Type')).toBeInTheDocument();
    expect(screen.getByText('Color Scheme')).toBeInTheDocument();
    expect(screen.queryByText('Color Preset')).not.toBeInTheDocument();
    expect(screen.queryByText('Topbar Style')).not.toBeInTheDocument();
  });

  it('omits Spotlight theme actions when Layout sets showConfigButton={false} and showColorSchemeToggle={false}', async () => {
    render(
      <BenthicProvider>
        <Layout
          menuModel={sampleMenu}
          showConfigButton={false}
          showColorSchemeToggle={false}
          enableSpotlight
        >
          <div>Hidden Controls Content</div>
        </Layout>
      </BenthicProvider>
    );

    act(() => {
      spotlight.open();
    });

    expect(
      await screen.findByPlaceholderText('Search pages, components, or theme actions...')
    ).toBeInTheDocument();
    expect(screen.queryByText('Theme & Workspace')).not.toBeInTheDocument();
    expect(screen.queryByText('Open Theme Configurator')).not.toBeInTheDocument();
    expect(screen.queryByText('Switch to Dark Mode')).not.toBeInTheDocument();
    expect(screen.queryByText('Use Neutral Surface Topbar')).not.toBeInTheDocument();

    act(() => {
      spotlight.close();
    });
  });
});
