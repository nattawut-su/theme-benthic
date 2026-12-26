'use client';

import { Divider, Stack } from '@mantine/core';
import { Home } from 'lucide-react';
import AppMenuitem from './AppMenuitem';
import { MenuProvider } from './context/menucontext';
import { toKeyedMenuItems } from './menu-utils';
import type { AppMenuItem, SidebarVariant } from '@/types/layout';

const defaultMenuModel: AppMenuItem[] = [
  {
    label: 'Home',
    items: [{ label: 'Dashboard', icon: <Home size={16} />, to: '/' }],
  },
];

export interface AppMenuProps {
  model?: AppMenuItem[];
  variant?: SidebarVariant;
  onNavigate?: () => void;
}

const AppMenu = ({ model, variant = 'full', onNavigate }: AppMenuProps) => {
  const items = model ?? defaultMenuModel;
  const isCompact = variant === 'slim' || variant === 'slim-plus';

  return (
    <MenuProvider>
      <Stack component="nav" aria-label="Sidebar navigation" gap={isCompact ? 0 : 4}>
        {toKeyedMenuItems(items).map(({ item, key: itemKey, order }) =>
          item.seperator ? (
            <Divider key={itemKey} my="xs" />
          ) : (
            <AppMenuitem
              key={itemKey}
              item={item}
              root
              index={order}
              variant={variant}
              onNavigate={onNavigate}
            />
          )
        )}
      </Stack>
    </MenuProvider>
  );
};

export default AppMenu;
