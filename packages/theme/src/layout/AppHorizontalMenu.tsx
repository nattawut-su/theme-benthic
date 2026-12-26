'use client';

import type React from 'react';
import { Badge, Box, Divider, Menu, UnstyledButton } from '@mantine/core';
import { ChevronDown, Home } from 'lucide-react';
import { RoutingLink as Link, useRouting } from '../routing/RoutingContext';
import { isDescendantActive, toKeyedMenuItems } from './menu-utils';
import type { AppMenuItem, HorizontalMenuVariant } from '@/types/layout';

const defaultMenuModel: AppMenuItem[] = [
  {
    label: 'Home',
    items: [{ label: 'Dashboard', icon: <Home size={16} />, to: '/' }],
  },
];

export interface AppHorizontalMenuProps {
  model?: AppMenuItem[];
  variant?: HorizontalMenuVariant;
  onNavigate?: () => void;
}

const activeDropdownItemStyle: React.CSSProperties = {
  backgroundColor: 'var(--mantine-primary-color-light)',
  color: 'var(--mantine-primary-color-light-color)',
  fontWeight: 600,
};

function renderDropdownItems(
  items: AppMenuItem[],
  pathname: string,
  scope: string,
  onNavigate?: () => void
): React.ReactNode {
  return toKeyedMenuItems(items, scope).map(({ item: child, key: itemKey }) => {
    if (child.visible === false) return null;
    if (child.seperator) {
      return <Menu.Divider key={itemKey} />;
    }

    const childActive = Boolean(child.to && pathname === child.to);
    const hasActiveDescendant = isDescendantActive(child.items, pathname);
    const badge = child.badge ? (
      <Badge size="xs" variant="light" color={child.badgeColor ?? undefined}>
        {child.badge}
      </Badge>
    ) : undefined;

    if (child.items && child.items.length > 0) {
      return (
        <Menu.Sub key={itemKey} position="right-start" openDelay={60} closeDelay={120}>
          <Menu.Sub.Target>
            <Menu.Sub.Item
              leftSection={child.icon}
              disabled={child.disabled}
              style={hasActiveDescendant ? activeDropdownItemStyle : undefined}
            >
              {child.label}
            </Menu.Sub.Item>
          </Menu.Sub.Target>
          <Menu.Sub.Dropdown>
            {renderDropdownItems(child.items, pathname, itemKey, onNavigate)}
          </Menu.Sub.Dropdown>
        </Menu.Sub>
      );
    }

    if (child.to) {
      return (
        <Menu.Item
          key={itemKey}
          component={Link}
          href={child.to}
          replace={child.replaceUrl}
          target={child.target}
          leftSection={child.icon}
          rightSection={badge}
          disabled={child.disabled}
          style={childActive ? activeDropdownItemStyle : undefined}
          onClick={(event) => {
            if (child.command) {
              child.command({
                originalEvent: event as unknown as React.MouseEvent<HTMLElement, MouseEvent>,
                item: child,
              });
            }
            onNavigate?.();
          }}
        >
          {child.label}
        </Menu.Item>
      );
    }

    if (child.url) {
      return (
        <Menu.Item
          key={itemKey}
          component="a"
          href={child.url}
          target={child.target}
          leftSection={child.icon}
          rightSection={badge}
          disabled={child.disabled}
          onClick={(event) => {
            if (child.command) {
              child.command({
                originalEvent: event as unknown as React.MouseEvent<HTMLElement, MouseEvent>,
                item: child,
              });
            }
          }}
        >
          {child.label}
        </Menu.Item>
      );
    }

    return (
      <Menu.Item
        key={itemKey}
        leftSection={child.icon}
        rightSection={badge}
        disabled={child.disabled}
        onClick={(event) => {
          if (child.command) {
            child.command({
              originalEvent: event as unknown as React.MouseEvent<HTMLElement, MouseEvent>,
              item: child,
            });
          }
          onNavigate?.();
        }}
      >
        {child.label}
      </Menu.Item>
    );
  });
}

const HorizontalLeafItem = ({
  item,
  itemClass,
  isActive,
  onNavigate,
}: {
  item: AppMenuItem;
  itemClass: string;
  isActive: boolean;
  onNavigate?: () => void;
}) => {
  const labelContent = (
    <>
      {item.icon && <span className="benthic-hmenu-icon">{item.icon}</span>}
      <span>{item.label}</span>
    </>
  );

  if (item.to) {
    return (
      <Link
        href={item.to}
        replace={item.replaceUrl}
        target={item.target}
        className={itemClass}
        data-active={isActive ? 'true' : undefined}
        aria-current={isActive ? 'page' : undefined}
        onClick={(event) => {
          item.command?.({
            originalEvent: event as unknown as React.MouseEvent<HTMLElement, MouseEvent>,
            item,
          });
          onNavigate?.();
        }}
      >
        {labelContent}
      </Link>
    );
  }

  if (item.url) {
    return (
      <a
        href={item.url}
        target={item.target}
        className={itemClass}
        data-active={isActive ? 'true' : undefined}
        onClick={(event) => {
          item.command?.({
            originalEvent: event as unknown as React.MouseEvent<HTMLElement, MouseEvent>,
            item,
          });
        }}
      >
        {labelContent}
      </a>
    );
  }

  return (
    <UnstyledButton
      type="button"
      className={itemClass}
      data-active={isActive ? 'true' : undefined}
      disabled={item.disabled}
      onClick={(event) => {
        item.command?.({ originalEvent: event, item });
        onNavigate?.();
      }}
    >
      {labelContent}
    </UnstyledButton>
  );
};

const HorizontalRootItem = ({
  item,
  itemKey,
  pathname,
  variant,
  onNavigate,
}: {
  item: AppMenuItem;
  itemKey: string;
  pathname: string;
  variant: HorizontalMenuVariant;
  onNavigate?: () => void;
}) => {
  if (item.visible === false) return null;

  const isInline = variant === 'inline';
  const itemClass = isInline ? 'benthic-inline-item' : 'benthic-hmenu-item';
  const isActive = Boolean(item.to && pathname === item.to) || isDescendantActive(item.items, pathname);

  // Root group with children -> dropdown menu
  if (item.items && item.items.length > 0) {
    return (
      <Menu
        position="bottom-start"
        trigger="click-hover"
        openDelay={60}
        closeDelay={150}
        shadow="md"
        width={220}
        offset={isInline ? 0 : 4}
      >
        <Menu.Target>
          <UnstyledButton
            type="button"
            className={itemClass}
            data-active={isActive ? 'true' : undefined}
            disabled={item.disabled}
          >
            {item.icon && <span className="benthic-hmenu-icon">{item.icon}</span>}
            <span>{item.label}</span>
            <ChevronDown size={14} className="benthic-hmenu-chevron" aria-hidden="true" />
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown style={{ maxHeight: 'min(70vh, 480px)', overflowY: 'auto' }}>
          {renderDropdownItems(item.items, pathname, itemKey, onNavigate)}
        </Menu.Dropdown>
      </Menu>
    );
  }

  return (
    <HorizontalLeafItem
      item={item}
      itemClass={itemClass}
      isActive={isActive}
      onNavigate={onNavigate}
    />
  );
};

const AppHorizontalMenu = ({
  model,
  variant = 'horizontal',
  onNavigate,
}: AppHorizontalMenuProps) => {
  const { pathname } = useRouting();
  const items = model ?? defaultMenuModel;
  const isInline = variant === 'inline';

  return (
    <Box
      component="nav"
      aria-label="Main navigation"
      className={isInline ? 'benthic-inline-nav' : 'benthic-horizontal-bar'}
      visibleFrom="lg"
    >
      <Box className={isInline ? 'benthic-inline-list' : 'benthic-horizontal-list'}>
        {toKeyedMenuItems(items).map(({ item, key: itemKey }) =>
          item.seperator ? (
            <Divider key={itemKey} orientation="vertical" my={isInline ? 18 : 10} />
          ) : (
            <HorizontalRootItem
              key={itemKey}
              item={item}
              itemKey={itemKey}
              pathname={pathname}
              variant={variant}
              onNavigate={onNavigate}
            />
          )
        )}
      </Box>
    </Box>
  );
};

export default AppHorizontalMenu;
