import { safeMenuItem } from '../routing/destination';
import type { AppMenuItem } from '@/types/layout';

export interface KeyedMenuItem {
  item: AppMenuItem;
  key: string;
  order: number;
}

export function isDescendantActive(items: AppMenuItem[] | undefined, pathname: string): boolean {
  if (!items) return false;
  return items.some((child) => child.to === pathname || isDescendantActive(child.items, pathname));
}

function getBaseMenuKey(item: AppMenuItem): string {
  if (item.seperator) {
    return 'separator';
  }
  const parts = [item.label, item.to, item.url].filter(Boolean);
  return parts.length > 0 ? parts.join('::') : 'menu-item';
}

export function toKeyedMenuItems(items: AppMenuItem[], scope = ''): KeyedMenuItem[] {
  const counts = new Map<string, number>();
  const result: KeyedMenuItem[] = [];
  let order = 0;

  for (const raw of items) {
    const item = safeMenuItem(raw);
    const base = getBaseMenuKey(item);
    const seen = (counts.get(base) ?? 0) + 1;
    counts.set(base, seen);

    const suffix = seen > 1 ? `#${seen}` : '';
    const key = scope ? `${scope}/${base}${suffix}` : `${base}${suffix}`;
    result.push({ item, key, order });
    order += 1;
  }

  return result;
}
