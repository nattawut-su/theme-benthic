'use client';

import React from 'react';
import { Divider, Stack } from '@mantine/core';
import { Home } from 'lucide-react';
import AppMenuitem from './AppMenuitem';
import { MenuProvider } from './context/menucontext';
import type { AppMenuItem } from '@/types/layout';

const defaultMenuModel: AppMenuItem[] = [
  {
    label: 'Home',
    items: [{ label: 'Dashboard', icon: <Home size={16} />, to: '/' }],
  },
];

export interface AppMenuProps {
  model?: AppMenuItem[];
  mini?: boolean;
  onNavigate?: () => void;
}

const AppMenu = ({ model, mini = false, onNavigate }: AppMenuProps) => {
  const items = model ?? defaultMenuModel;

  return (
    <MenuProvider>
      <Stack component="nav" aria-label="Sidebar navigation" gap={mini ? 0 : 4}>
        {items.map((item, i) =>
          item.seperator ? (
            <Divider key={`sep-${i}`} my="xs" />
          ) : (
            <AppMenuitem
              key={`${item.label}-${i}`}
              item={item}
              root
              index={i}
              mini={mini}
              onNavigate={onNavigate}
            />
          )
        )}
      </Stack>
    </MenuProvider>
  );
};

export default AppMenu;
