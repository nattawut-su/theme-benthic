'use client';

import { useContext, useMemo } from 'react';
import { safeMenuItem } from '../routing/destination';
import { useRouting } from '../routing/RoutingContext';
import {
  Spotlight,
  type SpotlightActionData,
  type SpotlightActionGroupData,
} from '@mantine/spotlight';
import { Moon, PanelLeft, Search, Settings, Sun } from 'lucide-react';
import { LayoutContext } from './context/layoutcontext';
import type { AppMenuItem } from '@/types/layout';

export interface AppSpotlightProps {
  menuModel?: AppMenuItem[];
  extraActions?: (SpotlightActionData | SpotlightActionGroupData)[];
  showConfigAction?: boolean;
  showColorSchemeAction?: boolean;
}

function flattenMenuItems(
  items: AppMenuItem[],
  groupName: string,
  navigate: (to: string) => void
): SpotlightActionData[] {
  const result: SpotlightActionData[] = [];

  for (const raw of items) {
    const item = safeMenuItem(raw);
    if (item.visible === false || item.disabled) continue;

    if (item.to) {
      result.push({
        id: `nav-${item.to}-${item.label}`,
        label: item.label,
        description: `${groupName} — ${item.to}`,
        leftSection: item.icon,
        onClick: () => navigate(item.to!),
      });
    }

    if (item.items && item.items.length > 0) {
      result.push(...flattenMenuItems(item.items, item.label || groupName, navigate));
    }
  }

  return result;
}

function buildMenuSpotlightGroups(
  menuModel: AppMenuItem[] | undefined,
  navigate: (to: string) => void
): SpotlightActionGroupData[] {
  if (!menuModel || menuModel.length === 0) return [];

  const groups: SpotlightActionGroupData[] = [];
  const flatActions: SpotlightActionData[] = [];

  for (const raw of menuModel) {
    const rootItem = safeMenuItem(raw);
    if (rootItem.visible === false || rootItem.seperator) continue;

    if (rootItem.items && rootItem.items.length > 0) {
      const navItems = flattenMenuItems(rootItem.items, rootItem.label, navigate);
      if (navItems.length > 0) {
        groups.push({ group: rootItem.label, actions: navItems });
      }
      continue;
    }

    if (rootItem.to && !rootItem.disabled) {
      flatActions.push({
        id: `nav-${rootItem.to}-${rootItem.label}`,
        label: rootItem.label,
        description: rootItem.to,
        leftSection: rootItem.icon,
        onClick: () => navigate(rootItem.to!),
      });
    }
  }

  if (flatActions.length > 0) {
    groups.unshift({ group: 'Navigation', actions: flatActions });
  }

  return groups;
}

const AppSpotlight = ({
  menuModel,
  extraActions,
  showConfigAction = true,
  showColorSchemeAction = true,
}: AppSpotlightProps) => {
  const { navigate } = useRouting();
  const { layoutConfig, setLayoutConfig, lockedConfig, isConfigFullyLocked, openConfigSidebar } =
    useContext(LayoutContext);

  const actions = useMemo<(SpotlightActionData | SpotlightActionGroupData)[]>(() => {
    const groups: (SpotlightActionData | SpotlightActionGroupData)[] = [
      ...buildMenuSpotlightGroups(menuModel, navigate),
    ];

    const themeActions: SpotlightActionData[] = [];

    if (showColorSchemeAction && !lockedConfig.colorScheme) {
      themeActions.push({
        id: 'action-toggle-color-scheme',
        label: layoutConfig.colorScheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        description: 'Toggle between light and dark color schemes',
        leftSection: layoutConfig.colorScheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />,
        onClick: () =>
          setLayoutConfig((prev) => ({
            ...prev,
            colorScheme: prev.colorScheme === 'dark' ? 'light' : 'dark',
          })),
      });
    }

    if (showConfigAction && !lockedConfig.topbarStyle) {
      themeActions.push({
        id: 'action-toggle-topbar',
        label:
          layoutConfig.topbarStyle === 'brand'
            ? 'Use Neutral Surface Topbar'
            : 'Use Brand Colored Topbar',
        description: 'Switch topbar appearance between brand and surface',
        leftSection: <PanelLeft size={16} />,
        onClick: () =>
          setLayoutConfig((prev) => ({
            ...prev,
            topbarStyle: prev.topbarStyle === 'brand' ? 'surface' : 'brand',
          })),
      });
    }

    if (showConfigAction && !isConfigFullyLocked) {
      themeActions.push({
        id: 'action-open-config',
        label: 'Open Theme Configurator',
        description: 'Customize preset, radius, scale, and menu type',
        leftSection: <Settings size={16} />,
        onClick: openConfigSidebar,
      });
    }

    if (themeActions.length > 0) {
      groups.push({
        group: 'Theme & Workspace',
        actions: themeActions,
      });
    }

    if (extraActions && extraActions.length > 0) {
      groups.push(...extraActions);
    }

    return groups;
  }, [
    menuModel,
    extraActions,
    navigate,
    showConfigAction,
    showColorSchemeAction,
    lockedConfig.colorScheme,
    lockedConfig.topbarStyle,
    isConfigFullyLocked,
    layoutConfig.colorScheme,
    layoutConfig.topbarStyle,
    setLayoutConfig,
    openConfigSidebar,
  ]);

  return (
    <Spotlight
      actions={actions}
      nothingFound="No matching routes or actions..."
      highlightQuery
      scrollable
      maxHeight={420}
      shortcut={['mod + K', '/']}
      searchProps={{
        leftSection: <Search size={18} />,
        placeholder: 'Search pages, components, or theme actions...',
      }}
    />
  );
};

export default AppSpotlight;
