'use client';

import React from 'react';
import { ScrollArea } from '@mantine/core';
import AppMenu from './AppMenu';
import type { AppMenuItem } from '@/types/layout';

export interface AppSidebarProps {
  menuModel?: AppMenuItem[];
  mini?: boolean;
  onNavigate?: () => void;
}

const AppSidebar = ({ menuModel, mini = false, onNavigate }: AppSidebarProps) => {
  return (
    <ScrollArea h="100%" type="hover" scrollbarSize={6} p={mini ? 'xs' : 'sm'}>
      <AppMenu model={menuModel} mini={mini} onNavigate={onNavigate} />
    </ScrollArea>
  );
};

export default AppSidebar;
