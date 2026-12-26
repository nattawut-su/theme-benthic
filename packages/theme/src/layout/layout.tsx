'use client';

import React, { useCallback, useContext, useEffect } from 'react';
import { useRouting } from '../routing/RoutingContext';
import { AppShell, Box, Drawer, Text } from '@mantine/core';
import AppConfig from './AppConfig';
import AppFooter from './AppFooter';
import AppSidebar from './AppSidebar';
import AppSpotlight from './AppSpotlight';
import AppTopbar from './AppTopbar';
import { LayoutContext } from './context/layoutcontext';
import type { LayoutProps, LayoutState } from '@/types/layout';

const Layout = ({
  children,
  menuModel,
  brandName = 'BENTHIC',
  brandLogo,
  footer,
  topbarActions,
  userMenu,
  enableSpotlight = true,
  spotlightActions,
  showConfigButton = true,
  showColorSchemeToggle = true,
}: LayoutProps) => {
  const { pathname } = useRouting();
  const { layoutConfig, layoutState, setLayoutState } = useContext(LayoutContext);

  const closeMenus = useCallback(() => {
    setLayoutState((prev: LayoutState) => ({
      ...prev,
      overlayMenuActive: false,
      mobileMenuOpened: false,
    }));
  }, [setLayoutState]);

  useEffect(() => {
    closeMenus();
  }, [pathname, closeMenus]);

  const isOverlay = layoutConfig.menuMode === 'overlay';
  const isMini = layoutConfig.menuMode === 'mini' && !layoutState.staticMenuDesktopInactive;
  const isStaticHidden = layoutConfig.menuMode === 'static' && layoutState.staticMenuDesktopInactive;
  const navbarWidth = isMini ? 76 : 272;

  return (
    <>
      <AppShell
        header={{ height: 64 }}
        navbar={{
          width: navbarWidth,
          breakpoint: 'lg',
          collapsed: {
            mobile: !layoutState.mobileMenuOpened,
            desktop: isOverlay || isStaticHidden,
          },
        }}
        padding="lg"
      >
        <AppShell.Header withBorder={false}>
          <AppTopbar
            brandName={brandName}
            brandLogo={brandLogo}
            topbarActions={topbarActions}
            userMenu={userMenu}
            enableSpotlight={enableSpotlight}
            showColorSchemeToggle={showColorSchemeToggle}
            showConfigButton={showConfigButton}
          />
        </AppShell.Header>

        <AppShell.Navbar className="benthic-navbar" p={0}>
          <AppSidebar menuModel={menuModel} mini={isMini} onNavigate={closeMenus} />
        </AppShell.Navbar>

        <AppShell.Main className="benthic-main">
          <Box style={{ flex: 1, paddingBottom: '1.5rem' }}>{children}</Box>
          {footer ?? <AppFooter brandName={brandName} />}
        </AppShell.Main>
      </AppShell>

      {isOverlay && (
        <Drawer
          opened={layoutState.overlayMenuActive}
          onClose={closeMenus}
          position="left"
          size={280}
          padding={0}
          title={
            <Text fw={700} size="md">
              {brandName}
            </Text>
          }
        >
          <AppSidebar menuModel={menuModel} mini={false} onNavigate={closeMenus} />
        </Drawer>
      )}

      {showConfigButton && <AppConfig />}
      {enableSpotlight && <AppSpotlight menuModel={menuModel} extraActions={spotlightActions} />}
    </>
  );
};

export default Layout;
