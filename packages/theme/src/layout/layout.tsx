'use client';

import { useCallback, useContext, useEffect } from 'react';
import { useRouting } from '../routing/RoutingContext';
import { AppShell, Box, Drawer, Text } from '@mantine/core';
import AppConfig from './AppConfig';
import AppFooter from './AppFooter';
import AppHorizontalMenu from './AppHorizontalMenu';
import AppSidebar from './AppSidebar';
import AppSpotlight from './AppSpotlight';
import AppTopbar from './AppTopbar';
import { LayoutContext } from './context/layoutcontext';
import type { LayoutProps, LayoutState, SidebarVariant } from '@/types/layout';

function getSidebarLayout(
  isSlim: boolean,
  isSlimPlus: boolean
): { sidebarVariant: SidebarVariant; navbarWidth: number } {
  if (isSlim) {
    return { sidebarVariant: 'slim', navbarWidth: 76 };
  }
  if (isSlimPlus) {
    return { sidebarVariant: 'slim-plus', navbarWidth: 104 };
  }
  return { sidebarVariant: 'full', navbarWidth: 272 };
}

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
  const { layoutConfig, isConfigFullyLocked, layoutState, setLayoutState } =
    useContext(LayoutContext);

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
  const isHorizontal = layoutConfig.menuMode === 'horizontal';
  const isInline = layoutConfig.menuMode === 'inline';
  const isSlim =
    layoutConfig.menuMode === 'slim' &&
    !layoutState.staticMenuDesktopInactive &&
    !layoutState.mobileMenuOpened;
  const isSlimPlus =
    layoutConfig.menuMode === 'slim-plus' &&
    !layoutState.staticMenuDesktopInactive &&
    !layoutState.mobileMenuOpened;
  const isStaticHidden =
    layoutConfig.menuMode === 'static' && layoutState.staticMenuDesktopInactive;

  const { sidebarVariant, navbarWidth } = getSidebarLayout(isSlim, isSlimPlus);

  return (
    <>
      <AppShell
        header={{ height: isHorizontal ? { base: 64, lg: 108 } : 64 }}
        navbar={{
          width: navbarWidth,
          breakpoint: 'lg',
          collapsed: {
            mobile: !layoutState.mobileMenuOpened,
            desktop: isOverlay || isStaticHidden || isHorizontal || isInline,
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
            inlineMenu={
              isInline ? (
                <AppHorizontalMenu model={menuModel} variant="inline" onNavigate={closeMenus} />
              ) : undefined
            }
            enableSpotlight={enableSpotlight}
            showColorSchemeToggle={showColorSchemeToggle}
            showConfigButton={showConfigButton}
          />
          {isHorizontal && (
            <AppHorizontalMenu model={menuModel} variant="horizontal" onNavigate={closeMenus} />
          )}
        </AppShell.Header>

        <AppShell.Navbar className="benthic-navbar" p={0}>
          <AppSidebar menuModel={menuModel} variant={sidebarVariant} onNavigate={closeMenus} />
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
          <AppSidebar menuModel={menuModel} variant="full" onNavigate={closeMenus} />
        </Drawer>
      )}

      {showConfigButton && !isConfigFullyLocked && <AppConfig />}
      {enableSpotlight && (
        <AppSpotlight
          menuModel={menuModel}
          extraActions={spotlightActions}
          showConfigAction={showConfigButton}
          showColorSchemeAction={showColorSchemeToggle}
        />
      )}
    </>
  );
};

export default Layout;
