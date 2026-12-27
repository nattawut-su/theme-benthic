'use client';

import { useContext } from 'react';
import { RoutingLink as Link } from '../routing/RoutingContext';
import {
  ActionIcon,
  Box,
  Group,
  Indicator,
  Kbd,
  Menu,
  Text,
  Tooltip,
  UnstyledButton,
  useComputedColorScheme,
} from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { Menu as MenuIcon, Moon, MoreVertical, Search, Settings, Sun } from 'lucide-react';
import { LayoutContext } from './context/layoutcontext';
import type { AppTopbarProps } from '@/types/layout';

const AppTopbar = ({
  brandName = 'BENTHIC',
  brandLogo,
  topbarActions,
  userMenu,
  inlineMenu,
  enableSpotlight = true,
  showColorSchemeToggle = true,
  showConfigButton = true,
}: AppTopbarProps) => {
  const {
    layoutConfig,
    setLayoutConfig,
    configSaveMode,
    lockedConfig,
    isConfigFullyLocked,
    hasUnsavedConfig,
    onMenuToggle,
    openConfigSidebar,
  } = useContext(LayoutContext);
  const computedColorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  const isDark = computedColorScheme === 'dark';
  const hideDesktopToggle =
    layoutConfig.menuMode === 'horizontal' || layoutConfig.menuMode === 'inline';
  const canToggleColorScheme = showColorSchemeToggle && !lockedConfig.colorScheme;
  const canOpenConfig = showConfigButton && !isConfigFullyLocked;
  const showUnsavedIndicator = configSaveMode === 'manual' && hasUnsavedConfig;

  const toggleColorScheme = () => {
    setLayoutConfig((prev) => ({
      ...prev,
      colorScheme: isDark ? 'light' : 'dark',
    }));
  };

  return (
    <Group h={64} px="md" justify="space-between" wrap="nowrap" gap="md" className="benthic-topbar">
      <Group
        gap="sm"
        wrap="nowrap"
        h="100%"
        style={{ flex: inlineMenu ? 1 : undefined, minWidth: 0 }}
      >
        <Link
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.625rem',
            textDecoration: 'none',
            color: 'inherit',
            minWidth: inlineMenu ? undefined : 168,
            flexShrink: 0,
          }}
        >
          {brandLogo ?? (
            <Box
              component="span"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 'var(--mantine-radius-default)',
                backgroundColor: 'var(--benthic-topbar-hover)',
                border: '1px solid var(--benthic-topbar-hover)',
                fontWeight: 700,
                fontSize: '0.875rem',
              }}
            >
              {brandName.charAt(0).toUpperCase()}
            </Box>
          )}
          <Text fw={700} size="lg" style={{ letterSpacing: '-0.02em', color: 'inherit' }}>
            {brandName}
          </Text>
        </Link>

        <Box hiddenFrom={hideDesktopToggle ? 'lg' : undefined} style={{ flexShrink: 0 }}>
          <Tooltip label="Toggle menu" openDelay={300}>
            <ActionIcon
              variant="subtle"
              size="lg"
              aria-label="Toggle Menu"
              onClick={onMenuToggle}
              className="benthic-topbar-btn"
            >
              <MenuIcon size={20} />
            </ActionIcon>
          </Tooltip>
        </Box>

        {inlineMenu}
      </Group>

      <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }}>
        {enableSpotlight && (
          <UnstyledButton
            type="button"
            onClick={() => spotlight.open()}
            aria-label="Open quick search"
            className="benthic-spotlight-trigger"
            visibleFrom="sm"
          >
            <Search size={14} />
            <span>Search...</span>
            <Kbd size="xs" style={{ marginLeft: 8 }}>
              Ctrl+K
            </Kbd>
          </UnstyledButton>
        )}

        {enableSpotlight && (
          <ActionIcon
            variant="subtle"
            size="lg"
            aria-label="Open quick search mobile"
            onClick={() => spotlight.open()}
            className="benthic-topbar-btn"
            hiddenFrom="sm"
          >
            <Search size={18} />
          </ActionIcon>
        )}

        <Group gap="xs" wrap="nowrap" visibleFrom="md">
          {topbarActions}

          {canToggleColorScheme && (
            <Tooltip label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} openDelay={300}>
              <ActionIcon
                variant="subtle"
                size="lg"
                aria-label="Toggle color scheme"
                onClick={toggleColorScheme}
                className="benthic-topbar-btn"
              >
                {isDark ? <Sun size={18} /> : <Moon size={18} />}
              </ActionIcon>
            </Tooltip>
          )}

          {userMenu}

          {canOpenConfig && (
            <Tooltip
              label={showUnsavedIndicator ? 'Theme Configurator (unsaved changes)' : 'Theme Configurator'}
              openDelay={300}
            >
              <Indicator
                color="red"
                size={8}
                offset={4}
                disabled={!showUnsavedIndicator}
                data-unsaved-indicator={showUnsavedIndicator ? 'true' : undefined}
              >
                <ActionIcon
                  variant="subtle"
                  size="lg"
                  aria-label="Open theme configurator"
                  onClick={openConfigSidebar}
                  className="benthic-topbar-btn"
                >
                  <Settings size={18} />
                </ActionIcon>
              </Indicator>
            </Tooltip>
          )}
        </Group>

        {(canToggleColorScheme || canOpenConfig) && (
          <Menu position="bottom-end" shadow="md" width={200}>
            <Menu.Target>
              <Indicator color="red" size={8} offset={4} disabled={!showUnsavedIndicator}>
                <ActionIcon
                  variant="subtle"
                  size="lg"
                  aria-label="More actions"
                  className="benthic-topbar-btn"
                  hiddenFrom="md"
                >
                  <MoreVertical size={18} />
                </ActionIcon>
              </Indicator>
            </Menu.Target>
            <Menu.Dropdown>
              {canToggleColorScheme && (
                <Menu.Item
                  leftSection={isDark ? <Sun size={15} /> : <Moon size={15} />}
                  onClick={toggleColorScheme}
                >
                  {isDark ? 'Light Mode' : 'Dark Mode'}
                </Menu.Item>
              )}
              {canOpenConfig && (
                <Menu.Item leftSection={<Settings size={15} />} onClick={openConfigSidebar}>
                  {showUnsavedIndicator ? 'Theme Configurator •' : 'Theme Configurator'}
                </Menu.Item>
              )}
            </Menu.Dropdown>
          </Menu>
        )}
      </Group>
    </Group>
  );
};

export default AppTopbar;
