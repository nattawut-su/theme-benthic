'use client';

import React from 'react';
import Link from 'next/link';
import { ActionIcon, Avatar, Menu, Tooltip } from '@mantine/core';
import { Layout } from '@nattawut-su/theme-benthic';
import { Calendar, LogIn, ShieldAlert, User } from 'lucide-react';
import { showcaseMenu } from './showcase-menu';

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const topbarActions = (
    <Tooltip label="Navigation & Menu Demo" openDelay={300}>
      <ActionIcon
        component={Link}
        href="/uikit/menu"
        variant="subtle"
        size="lg"
        aria-label="Menu demo"
        className="benthic-topbar-btn"
      >
        <Calendar size={18} />
      </ActionIcon>
    </Tooltip>
  );

  const userMenu = (
    <Menu position="bottom-end" shadow="md" width={200}>
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          size="lg"
          aria-label="Account menu"
          className="benthic-topbar-btn"
        >
          <Avatar size={26} radius="xl" color="benthic" variant="filled">
            BN
          </Avatar>
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Benthic Demo User</Menu.Label>
        <Menu.Item component={Link} href="/auth/login" leftSection={<LogIn size={14} />}>
          Login Page
        </Menu.Item>
        <Menu.Item component={Link} href="/auth/access" leftSection={<ShieldAlert size={14} />}>
          Access Denied
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item component={Link} href="/documentation" leftSection={<User size={14} />}>
          Documentation
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );

  return (
    <Layout
      menuModel={showcaseMenu}
      brandName="BENTHIC"
      enableSpotlight
      topbarActions={topbarActions}
      userMenu={userMenu}
    >
      {children}
    </Layout>
  );
}
