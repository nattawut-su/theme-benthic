'use client';

import React, { useContext } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Divider,
  Drawer,
  Group,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import { Minus, Moon, Monitor, Plus, RotateCcw, Sun } from 'lucide-react';
import { LayoutContext } from './context/layoutcontext';
import { BENTHIC_THEME_PRESETS } from '@/theme/presets';
import type {
  AppConfigProps,
  BenthicRadius,
  ColorScheme,
  MenuMode,
  ThemePreset,
  TopbarStyle,
} from '@/types/layout';

const SCALES = [12, 13, 14, 15, 16] as const;

const LayoutPreviewLogo = ({ topbarColor, primaryColor }: { topbarColor: string; primaryColor: string }) => (
  <Box
    component="span"
    aria-hidden="true"
    style={{
      display: 'flex',
      flexDirection: 'column',
      width: 38,
      height: 28,
      flexShrink: 0,
      overflow: 'hidden',
      borderRadius: 4,
      border: '1px solid var(--mantine-color-default-border)',
      backgroundColor: 'var(--mantine-color-body)',
    }}
  >
    <Box component="span" style={{ height: 7, width: '100%', backgroundColor: topbarColor }} />
    <Box component="span" style={{ display: 'flex', flex: 1, gap: 2, padding: 2 }}>
      <Box
        component="span"
        style={{
          width: 10,
          borderRadius: 2,
          backgroundColor: 'var(--mantine-color-default-hover)',
          padding: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box component="span" style={{ height: 3, width: '100%', borderRadius: 1, backgroundColor: primaryColor }} />
        <Box
          component="span"
          style={{ height: 2, width: '100%', borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.4 }}
        />
      </Box>
      <Box
        component="span"
        style={{
          flex: 1,
          padding: 2,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Box
          component="span"
          style={{ height: 2, width: '75%', borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.4 }}
        />
        <Box
          component="span"
          style={{ height: 5, width: 10, alignSelf: 'flex-end', borderRadius: 1, backgroundColor: primaryColor }}
        />
      </Box>
    </Box>
  </Box>
);

const AppConfig = ({ simple = false }: AppConfigProps) => {
  const { layoutConfig, setLayoutConfig, resetLayoutConfig, layoutState, closeConfigSidebar, setLayoutState } =
    useContext(LayoutContext);

  const changeMenuMode = (mode: MenuMode) => {
    setLayoutConfig((prev) => ({ ...prev, menuMode: mode }));
    setLayoutState((prev) => ({
      ...prev,
      overlayMenuActive: false,
      staticMenuDesktopInactive: false,
      mobileMenuOpened: false,
    }));
  };

  const changeTopbarStyle = (topbarStyle: TopbarStyle) => {
    setLayoutConfig((prev) => ({ ...prev, topbarStyle }));
  };

  const changeColorScheme = (colorScheme: ColorScheme) => {
    setLayoutConfig((prev) => ({ ...prev, colorScheme }));
  };

  const changeTheme = (theme: ThemePreset) => {
    setLayoutConfig((prev) => ({ ...prev, theme }));
  };

  const changeRadius = (radius: BenthicRadius) => {
    setLayoutConfig((prev) => ({ ...prev, radius }));
  };

  const decrementScale = () => {
    setLayoutConfig((prev) => ({ ...prev, scale: Math.max(12, prev.scale - 1) }));
  };

  const incrementScale = () => {
    setLayoutConfig((prev) => ({ ...prev, scale: Math.min(16, prev.scale + 1) }));
  };

  return (
    <Drawer
      opened={layoutState.configSidebarVisible}
      onClose={closeConfigSidebar}
      position="right"
      size="sm"
      title={
        <Text fw={700} size="md">
          Theme Configurator
        </Text>
      }
    >
      <Stack gap="lg">
        <Box>
          <Group justify="space-between" mb="xs">
            <Text size="sm" fw={600}>
              UI Scale
            </Text>
            <Text size="xs" c="dimmed">
              {layoutConfig.scale}px
            </Text>
          </Group>
          <Group gap="xs" align="center">
            <ActionIcon
              variant="default"
              size="md"
              onClick={decrementScale}
              disabled={layoutConfig.scale <= SCALES[0]}
              aria-label="Decrease scale"
            >
              <Minus size={15} />
            </ActionIcon>
            <Group gap={8} justify="center" style={{ flex: 1 }}>
              {SCALES.map((item) => (
                <Box
                  key={item}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '999px',
                    backgroundColor:
                      item === layoutConfig.scale
                        ? 'var(--mantine-primary-color-filled)'
                        : 'var(--mantine-color-default-border)',
                    transition: 'background-color 150ms ease',
                  }}
                />
              ))}
            </Group>
            <ActionIcon
              variant="default"
              size="md"
              onClick={incrementScale}
              disabled={layoutConfig.scale >= SCALES[SCALES.length - 1]}
              aria-label="Increase scale"
            >
              <Plus size={15} />
            </ActionIcon>
          </Group>
        </Box>

        <Box>
          <Text size="sm" fw={600} mb="xs">
            Border Radius
          </Text>
          <SegmentedControl
            fullWidth
            size="xs"
            value={layoutConfig.radius}
            onChange={(value) => changeRadius(value as BenthicRadius)}
            data={[
              { label: 'XS', value: 'xs' },
              { label: 'SM', value: 'sm' },
              { label: 'MD', value: 'md' },
              { label: 'LG', value: 'lg' },
              { label: 'XL', value: 'xl' },
            ]}
          />
        </Box>

        {!simple && (
          <Box>
            <Text size="sm" fw={600} mb="xs">
              Sidebar Mode
            </Text>
            <SegmentedControl
              fullWidth
              size="xs"
              value={layoutConfig.menuMode}
              onChange={(value) => changeMenuMode(value as MenuMode)}
              data={[
                { label: 'Static', value: 'static' },
                { label: 'Overlay', value: 'overlay' },
                { label: 'Mini Rail', value: 'mini' },
              ]}
            />
          </Box>
        )}

        {!simple && (
          <Box>
            <Text size="sm" fw={600} mb="xs">
              Topbar Style
            </Text>
            <SegmentedControl
              fullWidth
              size="xs"
              value={layoutConfig.topbarStyle}
              onChange={(value) => changeTopbarStyle(value as TopbarStyle)}
              data={[
                { label: 'Brand Color', value: 'brand' },
                { label: 'Neutral Surface', value: 'surface' },
              ]}
            />
          </Box>
        )}

        <Box>
          <Text size="sm" fw={600} mb="xs">
            Color Scheme
          </Text>
          <SegmentedControl
            fullWidth
            size="xs"
            value={layoutConfig.colorScheme}
            onChange={(value) => changeColorScheme(value as ColorScheme)}
            data={[
              {
                value: 'light',
                label: (
                  <Group gap={6} justify="center" wrap="nowrap">
                    <Sun size={14} />
                    <span>Light</span>
                  </Group>
                ),
              },
              {
                value: 'dark',
                label: (
                  <Group gap={6} justify="center" wrap="nowrap">
                    <Moon size={14} />
                    <span>Dark</span>
                  </Group>
                ),
              },
              {
                value: 'auto',
                label: (
                  <Group gap={6} justify="center" wrap="nowrap">
                    <Monitor size={14} />
                    <span>Auto</span>
                  </Group>
                ),
              },
            ]}
          />
        </Box>

        <Box>
          <Text size="sm" fw={600} mb={2}>
            Color Preset
          </Text>
          <Text size="xs" c="dimmed" mb="xs">
            Mantine v10 OKLCH primary accents &amp; brand topbar
          </Text>
          <SimpleGrid cols={2} spacing="xs">
            {BENTHIC_THEME_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => changeTheme(preset.id)}
                className="benthic-preset-card"
                data-active={layoutConfig.theme === preset.id ? 'true' : undefined}
              >
                <LayoutPreviewLogo topbarColor={preset.topbarColor} primaryColor={preset.primaryColor} />
                <Text size="xs" fw={600} truncate>
                  {preset.label}
                </Text>
              </button>
            ))}
          </SimpleGrid>
        </Box>

        <Divider />

        <Button
          variant="light"
          color="gray"
          size="xs"
          leftSection={<RotateCcw size={14} />}
          onClick={resetLayoutConfig}
          fullWidth
        >
          Reset to Defaults
        </Button>
      </Stack>
    </Drawer>
  );
};

export default AppConfig;
