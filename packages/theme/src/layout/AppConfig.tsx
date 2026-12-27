'use client';

import { useContext } from 'react';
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
import { Minus, Moon, Monitor, Plus, RotateCcw, Save, Sun } from 'lucide-react';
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
const MIN_SCALE = SCALES[0];
const MAX_SCALE = SCALES.at(-1) ?? 16;

const MENU_TYPES: readonly { value: MenuMode; label: string }[] = [
  { value: 'static', label: 'Static' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'slim', label: 'Slim' },
  { value: 'slim-plus', label: 'Slim+' },
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'inline', label: 'Inline' },
];

const MenuTypePreview = ({ mode, active }: { mode: MenuMode; active: boolean }) => {
  const accent = active ? 'var(--mantine-primary-color-filled)' : 'var(--mantine-color-dimmed)';
  const muted = 'var(--mantine-color-default-hover)';
  let previewSidebarWidth = 5;
  if (mode === 'static') {
    previewSidebarWidth = 11;
  } else if (mode === 'slim-plus') {
    previewSidebarWidth = 8;
  }

  return (
    <Box
      component="span"
      aria-hidden="true"
      style={{
        position: 'relative',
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
      {/* Topbar */}
      <Box
        component="span"
        style={{
          height: mode === 'inline' ? 9 : 6,
          width: '100%',
          backgroundColor: mode === 'inline' ? muted : accent,
          opacity: mode === 'inline' ? 1 : 0.85,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          paddingInline: 3,
          borderBottom: mode === 'inline' ? '1px solid var(--mantine-color-default-border)' : undefined,
        }}
      >
        {mode === 'inline' && (
          <>
            <Box component="span" style={{ width: 5, height: 4, borderRadius: 1, backgroundColor: accent }} />
            <Box
              component="span"
              style={{
                width: 6,
                height: 2,
                borderRadius: 1,
                backgroundColor: accent,
                boxShadow: `0 3px 0 ${accent}`,
              }}
            />
            <Box
              component="span"
              style={{ width: 5, height: 2, borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.45 }}
            />
            <Box
              component="span"
              style={{ width: 5, height: 2, borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.45 }}
            />
          </>
        )}
      </Box>

      {/* Horizontal sub-bar under topbar */}
      {mode === 'horizontal' && (
        <Box
          component="span"
          style={{
            height: 5,
            width: '100%',
            backgroundColor: muted,
            borderBottom: '1px solid var(--mantine-color-default-border)',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            paddingInline: 3,
          }}
        >
          <Box component="span" style={{ width: 6, height: 2, borderRadius: 1, backgroundColor: accent }} />
          <Box
            component="span"
            style={{ width: 6, height: 2, borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.45 }}
          />
          <Box
            component="span"
            style={{ width: 6, height: 2, borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.45 }}
          />
        </Box>
      )}

      {/* Body area */}
      <Box component="span" style={{ position: 'relative', display: 'flex', flex: 1, gap: 2, padding: 2 }}>
        {(mode === 'static' || mode === 'slim' || mode === 'slim-plus') && (
          <Box
            component="span"
            style={{
              width: previewSidebarWidth,
              borderRadius: 2,
              backgroundColor: muted,
              padding: 1.5,
              display: 'flex',
              flexDirection: 'column',
              alignItems: mode === 'static' ? 'stretch' : 'center',
              gap: 2,
            }}
          >
            <Box
              component="span"
              style={{
                height: mode === 'slim-plus' ? 4 : 3,
                width: mode === 'slim' ? 3 : '100%',
                borderRadius: 1,
                backgroundColor: accent,
              }}
            />
            <Box
              component="span"
              style={{
                height: mode === 'slim-plus' ? 4 : 2,
                width: mode === 'slim' ? 3 : '100%',
                borderRadius: 1,
                backgroundColor: 'var(--mantine-color-dimmed)',
                opacity: 0.4,
              }}
            />
          </Box>
        )}

        {mode === 'overlay' && (
          <Box
            component="span"
            style={{
              position: 'absolute',
              top: 1,
              bottom: 1,
              left: 1,
              width: 13,
              borderRadius: 2,
              backgroundColor: 'var(--mantine-color-body)',
              border: `1px solid ${accent}`,
              padding: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              zIndex: 1,
            }}
          >
            <Box component="span" style={{ height: 2.5, width: '100%', borderRadius: 1, backgroundColor: accent }} />
            <Box
              component="span"
              style={{ height: 2, width: '80%', borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.4 }}
            />
          </Box>
        )}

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
            style={{ height: 2, width: '70%', borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.35 }}
          />
          <Box
            component="span"
            style={{ height: 4, width: '45%', borderRadius: 1, backgroundColor: 'var(--mantine-color-dimmed)', opacity: 0.2 }}
          />
        </Box>
      </Box>
    </Box>
  );
};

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
  const {
    layoutConfig,
    setLayoutConfig,
    resetLayoutConfig,
    saveLayoutConfig,
    discardLayoutConfig,
    configSaveMode,
    lockedConfig,
    hasUnsavedConfig,
    isConfigLoading,
    isConfigSaving,
    configError,
    layoutState,
    closeConfigSidebar,
    setLayoutState,
  } = useContext(LayoutContext);

  const showScale = !lockedConfig.scale;
  const showRadius = !lockedConfig.radius;
  const showMenuType = !simple && !lockedConfig.menuMode;
  const showTopbarStyle = !simple && !lockedConfig.topbarStyle;
  const showColorScheme = !lockedConfig.colorScheme;
  const showTheme = !lockedConfig.theme;

  if (
    !showScale &&
    !showRadius &&
    !showMenuType &&
    !showTopbarStyle &&
    !showColorScheme &&
    !showTheme
  ) {
    return null;
  }

  const isManualMode = configSaveMode === 'manual';
  const errorMessage =
    configError instanceof Error && configError.message
      ? configError.message
      : 'Failed to save settings. Please try again.';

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
        {showScale && (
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
                disabled={layoutConfig.scale <= MIN_SCALE}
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
                disabled={layoutConfig.scale >= MAX_SCALE}
                aria-label="Increase scale"
              >
                <Plus size={15} />
              </ActionIcon>
            </Group>
          </Box>
        )}

        {showRadius && (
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
        )}

        {showMenuType && (
          <Box>
            <Text size="sm" fw={600} mb="xs">
              Menu Type
            </Text>
            <SimpleGrid cols={2} spacing="xs">
              {MENU_TYPES.map((option) => {
                const isActive = layoutConfig.menuMode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => changeMenuMode(option.value)}
                    className="benthic-preset-card"
                    data-active={isActive ? 'true' : undefined}
                    aria-pressed={isActive}
                  >
                    <MenuTypePreview mode={option.value} active={isActive} />
                    <Text size="xs" fw={600} truncate>
                      {option.label}
                    </Text>
                  </button>
                );
              })}
            </SimpleGrid>
          </Box>
        )}

        {showTopbarStyle && (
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

        {showColorScheme && (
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
        )}

        {showTheme && (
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
        )}

        <Divider />

        <Stack gap="xs">
          {isManualMode && hasUnsavedConfig && configError == null && (
            <Text size="xs" c="dimmed">
              Unsaved changes
            </Text>
          )}

          {configError != null && (
            <Text size="xs" c="red" role="alert">
              {errorMessage}
            </Text>
          )}

          {isManualMode && (
            <Group gap="xs" grow>
              <Button
                size="xs"
                leftSection={<Save size={14} />}
                loading={isConfigSaving}
                disabled={!hasUnsavedConfig || isConfigSaving || isConfigLoading}
                onClick={() => {
                  void saveLayoutConfig();
                }}
              >
                Save Changes
              </Button>
              {hasUnsavedConfig && (
                <Button
                  variant="default"
                  size="xs"
                  disabled={isConfigSaving || isConfigLoading}
                  onClick={discardLayoutConfig}
                >
                  Discard
                </Button>
              )}
            </Group>
          )}

          <Button
            variant="light"
            color="gray"
            size="xs"
            leftSection={<RotateCcw size={14} />}
            loading={!isManualMode && isConfigSaving}
            disabled={isConfigSaving || isConfigLoading}
            onClick={() => {
              void resetLayoutConfig();
            }}
            fullWidth
          >
            Reset to Defaults
          </Button>
        </Stack>
      </Stack>
    </Drawer>
  );
};

export default AppConfig;
