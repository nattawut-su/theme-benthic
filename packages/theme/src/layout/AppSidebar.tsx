'use client';

import { ScrollArea } from '@mantine/core';
import AppMenu from './AppMenu';
import type { AppMenuItem, SidebarVariant } from '@/types/layout';

export interface AppSidebarProps {
  menuModel?: AppMenuItem[];
  variant?: SidebarVariant;
  onNavigate?: () => void;
}

const AppSidebar = ({ menuModel, variant = 'full', onNavigate }: AppSidebarProps) => {
  const isCompact = variant === 'slim' || variant === 'slim-plus';

  return (
    <ScrollArea h="100%" type="hover" scrollbarSize={6} p={isCompact ? 'xs' : 'sm'}>
      <AppMenu model={menuModel} variant={variant} onNavigate={onNavigate} />
    </ScrollArea>
  );
};

export default AppSidebar;
