'use client';

import React, { useContext, useEffect } from 'react';
import { RoutingLink as Link, useRouting } from '../routing/RoutingContext';
import { Badge, Box, Divider, Menu, NavLink, Stack, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { MenuContext } from './context/menucontext';
import type { AppMenuItem, AppMenuItemProps } from '@/types/layout';

function isDescendantActive(items: AppMenuItem[] | undefined, pathname: string): boolean {
  if (!items) return false;
  return items.some((child) => child.to === pathname || isDescendantActive(child.items, pathname));
}

const MiniMenuItem = ({
  item,
  pathname,
  onNavigate,
}: {
  item: AppMenuItem;
  pathname: string;
  onNavigate?: () => void;
}) => {
  if (item.visible === false) return null;

  const isActive = Boolean(item.to && pathname === item.to) || isDescendantActive(item.items, pathname);

  // Parent with submenu -> Mantine Menu flyout on hover/click
  if (item.items && item.items.length > 0) {
    return (
      <Menu
        position="right-start"
        trigger="click-hover"
        openDelay={80}
        closeDelay={150}
        shadow="md"
        width={220}
        withArrow
      >
        <Menu.Target>
          <UnstyledButton
            type="button"
            className="benthic-mini-item"
            data-active={isActive ? 'true' : undefined}
            aria-label={item.label}
            disabled={item.disabled}
          >
            {item.icon ?? (
              <Text size="xs" fw={700}>
                {item.label.slice(0, 2).toUpperCase()}
              </Text>
            )}
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>{item.label}</Menu.Label>
          {item.items
            .filter((child) => child.visible !== false)
            .map((child, idx) =>
              child.to ? (
                <Menu.Item
                  key={`${child.label}-${idx}`}
                  component={Link}
                  href={child.to}
                  replace={child.replaceUrl}
                  target={child.target}
                  leftSection={child.icon}
                  disabled={child.disabled}
                  onClick={onNavigate}
                  style={
                    pathname === child.to
                      ? {
                          backgroundColor: 'var(--mantine-primary-color-light)',
                          color: 'var(--mantine-primary-color-light-color)',
                          fontWeight: 600,
                        }
                      : undefined
                  }
                >
                  {child.label}
                </Menu.Item>
              ) : (
                <Menu.Item
                  key={`${child.label}-${idx}`}
                  component="a"
                  href={child.url}
                  target={child.target}
                  leftSection={child.icon}
                  disabled={child.disabled}
                >
                  {child.label}
                </Menu.Item>
              )
            )}
        </Menu.Dropdown>
      </Menu>
    );
  }

  // Leaf item -> Tooltip + Link
  const content = item.icon ?? (
    <Text size="xs" fw={700}>
      {item.label.slice(0, 2).toUpperCase()}
    </Text>
  );

  if (item.to) {
    return (
      <Tooltip label={item.label} position="right" withArrow openDelay={120}>
        <Link
          href={item.to}
          replace={item.replaceUrl}
          target={item.target}
          onClick={onNavigate}
          className="benthic-mini-item"
          data-active={isActive ? 'true' : undefined}
          aria-label={item.label}
        >
          {content}
        </Link>
      </Tooltip>
    );
  }

  return (
    <Tooltip label={item.label} position="right" withArrow openDelay={120}>
      <a
        href={item.url}
        target={item.target}
        className="benthic-mini-item"
        data-active={isActive ? 'true' : undefined}
        aria-label={item.label}
      >
        {content}
      </a>
    </Tooltip>
  );
};

const AppMenuitem = ({ item, parentKey, index = 0, root = false, mini = false, onNavigate }: AppMenuItemProps) => {
  const { pathname } = useRouting();
  const { activeMenu, setActiveMenu } = useContext(MenuContext);

  const key = parentKey ? `${parentKey}-${index}` : String(index);
  const isActiveRoute = Boolean(item?.to && pathname === item.to);
  const hasActiveChild = isDescendantActive(item?.items, pathname);
  const isExpanded = activeMenu === key || activeMenu.startsWith(`${key}-`) || hasActiveChild;

  useEffect(() => {
    if (item?.to && item.to === pathname) {
      setActiveMenu(key);
    }
  }, [pathname, item?.to, key, setActiveMenu]);

  if (!item || item.visible === false) return null;

  // Mini rail mode: flatten root group into centered icon buttons with divider
  if (mini && root) {
    return (
      <Stack gap={4} align="center" py={4}>
        {index > 0 && <Divider w="60%" my={2} />}
        {item.items?.map((child, i) => (
          <MiniMenuItem key={`${child.label}-${i}`} item={child} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </Stack>
    );
  }

  // Full sidebar root section heading
  if (root) {
    return (
      <Box mb="sm">
        <Text
          size="xs"
          fw={700}
          tt="uppercase"
          c="dimmed"
          px="sm"
          mb={6}
          style={{ letterSpacing: '0.06em' }}
        >
          {item.label}
        </Text>
        <Stack gap={2}>
          {item.items?.map((child, i) => (
            <AppMenuitem
              key={`${child.label}-${i}`}
              item={child}
              index={i}
              parentKey={key}
              mini={false}
              onNavigate={onNavigate}
            />
          ))}
        </Stack>
      </Box>
    );
  }

  const badgeSection = item.badge ? (
    <Badge size="xs" variant="light" color={item.badgeColor ?? undefined}>
      {item.badge}
    </Badge>
  ) : undefined;

  // Parent with nested items
  if (item.items && item.items.length > 0) {
    return (
      <NavLink
        label={item.label}
        leftSection={item.icon}
        rightSection={badgeSection}
        disabled={item.disabled}
        defaultOpened={isExpanded}
        opened={isExpanded}
        onChange={(opened) => setActiveMenu(opened ? key : parentKey ?? '')}
        active={hasActiveChild}
        variant="subtle"
      >
        {item.items.map((child, i) => (
          <AppMenuitem
            key={`${child.label}-${i}`}
            item={child}
            index={i}
            parentKey={key}
            mini={false}
            onNavigate={onNavigate}
          />
        ))}
      </NavLink>
    );
  }

  // Internal route link
  if (item.to) {
    return (
      <NavLink
        component={Link}
        href={item.to}
        replace={item.replaceUrl}
        target={item.target}
        label={item.label}
        leftSection={item.icon}
        rightSection={badgeSection}
        active={isActiveRoute}
        disabled={item.disabled}
        variant="light"
        onClick={(event) => {
          if (item.command) {
            item.command({ originalEvent: event, item });
          }
          setActiveMenu(key);
          onNavigate?.();
        }}
      />
    );
  }

  // External link or command button
  return (
    <NavLink
      component={item.url ? 'a' : 'button'}
      href={item.url}
      target={item.target}
      label={item.label}
      leftSection={item.icon}
      rightSection={badgeSection}
      disabled={item.disabled}
      onClick={(event) => {
        if (item.command) {
          item.command({ originalEvent: event, item });
        }
        setActiveMenu(key);
      }}
    />
  );
};

export default AppMenuitem;
