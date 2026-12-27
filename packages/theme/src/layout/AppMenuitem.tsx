'use client';

import type React from 'react';
import { useContext, useEffect } from 'react';
import { linkRel, safeMenuItem } from '../routing/destination';
import { RoutingLink as Link, useRouting } from '../routing/RoutingContext';
import { Badge, Box, Divider, Menu, NavLink, Stack, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { MenuContext } from './context/menucontext';
import { isDescendantActive, toKeyedMenuItems } from './menu-utils';
import type { AppMenuItem, AppMenuItemProps } from '@/types/layout';

function renderFlyoutItems(
  items: AppMenuItem[],
  pathname: string,
  scope: string,
  onNavigate?: () => void
): React.ReactNode {
  return toKeyedMenuItems(items, scope)
    .filter(({ item: child }) => child.visible !== false)
    .map(({ item: child, key: itemKey }) => {
      if (child.seperator) {
        return <Menu.Divider key={itemKey} />;
      }

      const childActive = Boolean(child.to && pathname === child.to);
      const hasActiveChild = isDescendantActive(child.items, pathname);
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
                className={hasActiveChild ? 'benthic-menu-active' : undefined}
              >
                {child.label}
              </Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>
              {renderFlyoutItems(child.items, pathname, itemKey, onNavigate)}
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
            rel={linkRel(child.target)}
            leftSection={child.icon}
            rightSection={badge}
            disabled={child.disabled}
            onClick={onNavigate}
            className={childActive ? 'benthic-menu-active' : undefined}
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
            rel={linkRel(child.target)}
            leftSection={child.icon}
            rightSection={badge}
            disabled={child.disabled}
            onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
              if (child.command) {
                child.command({ originalEvent: event, item: child });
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
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
            if (child.command) {
              child.command({ originalEvent: event, item: child });
            }
            onNavigate?.();
          }}
        >
          {child.label}
        </Menu.Item>
      );
    });
}

const CompactLeafElement = ({
  item,
  itemClass,
  isActive,
  showLabel,
  innerContent,
  onNavigate,
}: {
  item: AppMenuItem;
  itemClass: string;
  isActive: boolean;
  showLabel: boolean;
  innerContent: React.ReactNode;
  onNavigate?: () => void;
}) => {
  const titleAttr = showLabel ? item.label : undefined;
  const activeAttr = isActive ? 'true' : undefined;

  if (item.to) {
    return (
      <Link
        href={item.to}
        replace={item.replaceUrl}
        target={item.target}
        rel={linkRel(item.target)}
        onClick={(event) => {
          item.command?.({
            originalEvent: event as unknown as React.MouseEvent<HTMLElement, MouseEvent>,
            item,
          });
          onNavigate?.();
        }}
        className={itemClass}
        data-active={activeAttr}
        aria-label={item.label}
        title={titleAttr}
      >
        {innerContent}
      </Link>
    );
  }

  if (item.url) {
    return (
      <a
        href={item.url}
        target={item.target}
        rel={linkRel(item.target)}
        className={itemClass}
        data-active={activeAttr}
        aria-label={item.label}
        title={titleAttr}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <UnstyledButton
      type="button"
      className={itemClass}
      data-active={activeAttr}
      aria-label={item.label}
      title={titleAttr}
      disabled={item.disabled}
      onClick={(event) => {
        item.command?.({ originalEvent: event, item });
        onNavigate?.();
      }}
    >
      {innerContent}
    </UnstyledButton>
  );
};

const CompactMenuItem = ({
  item,
  pathname,
  showLabel,
  onNavigate,
}: {
  item: AppMenuItem;
  pathname: string;
  showLabel: boolean;
  onNavigate?: () => void;
}) => {
  if (item.visible === false) return null;

  const isActive = Boolean(item.to && pathname === item.to) || isDescendantActive(item.items, pathname);
  const itemClass = showLabel ? 'benthic-slim-plus-item' : 'benthic-slim-item';

  const iconNode = item.icon ?? (
    <Text size="xs" fw={700}>
      {item.label.slice(0, 2).toUpperCase()}
    </Text>
  );

  const innerContent = showLabel ? (
    <>
      <span className="benthic-slim-plus-icon">{iconNode}</span>
      <span className="benthic-slim-plus-label">{item.label}</span>
    </>
  ) : (
    iconNode
  );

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
            className={itemClass}
            data-active={isActive ? 'true' : undefined}
            aria-label={item.label}
            title={showLabel ? item.label : undefined}
            disabled={item.disabled}
          >
            {innerContent}
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>{item.label}</Menu.Label>
          {renderFlyoutItems(item.items, pathname, item.label, onNavigate)}
        </Menu.Dropdown>
      </Menu>
    );
  }

  const leaf = (
    <CompactLeafElement
      item={item}
      itemClass={itemClass}
      isActive={isActive}
      showLabel={showLabel}
      innerContent={innerContent}
      onNavigate={onNavigate}
    />
  );

  if (showLabel) {
    return leaf;
  }

  return (
    <Tooltip label={item.label} position="right" withArrow openDelay={120}>
      {leaf}
    </Tooltip>
  );
};

function checkedItem(item?: AppMenuItem) {
  return item && safeMenuItem(item);
}

const AppMenuitem = ({
  item: rawItem,
  parentKey,
  index = 0,
  root = false,
  variant = 'full',
  onNavigate,
}: AppMenuItemProps) => {
  const item = checkedItem(rawItem);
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

  const isCompact = variant === 'slim' || variant === 'slim-plus';
  const showLabel = variant === 'slim-plus';

  // Slim / Slim+ mode: flatten root group into centered buttons with divider,
  // or render flat root item directly when it has no children
  if (isCompact && root) {
    if (item.items && item.items.length > 0) {
      return (
        <Stack gap={4} align="center" py={4} w="100%">
          {index > 0 && <Divider w="60%" my={2} />}
          {toKeyedMenuItems(item.items, key).map(({ item: child, key: itemKey }) => (
            <CompactMenuItem
              key={itemKey}
              item={child}
              pathname={pathname}
              showLabel={showLabel}
              onNavigate={onNavigate}
            />
          ))}
        </Stack>
      );
    }

    return (
      <Stack gap={4} align="center" py={2} w="100%">
        <CompactMenuItem
          item={item}
          pathname={pathname}
          showLabel={showLabel}
          onNavigate={onNavigate}
        />
      </Stack>
    );
  }

  // Full sidebar root section heading (only when root item is a group with children)
  if (root && item.items && item.items.length > 0) {
    return (
      <Box mb="sm">
        <Text
          size="xs"
          fw={700}
          tt="uppercase"
          c="dimmed"
          px="sm"
          mb={6}
          className="benthic-menu-heading"
        >
          {item.label}
        </Text>
        <Stack gap={2}>
          {toKeyedMenuItems(item.items, key).map(({ item: child, key: itemKey, order }) => (
            <AppMenuitem
              key={itemKey}
              item={child}
              index={order}
              parentKey={key}
              variant="full"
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
        {toKeyedMenuItems(item.items, key).map(({ item: child, key: itemKey, order }) => (
          <AppMenuitem
            key={itemKey}
            item={child}
            index={order}
            parentKey={key}
            variant="full"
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
        rel={linkRel(item.target)}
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
      rel={linkRel(item.target)}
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
