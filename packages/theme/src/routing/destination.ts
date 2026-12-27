import type { AppMenuItem } from '../types/layout';

const origin = 'https://benthic.invalid';

export function validDestination(value: unknown, kind: 'to' | 'url'): value is string {
  if (typeof value !== 'string' || !value || /[\\\s\p{Cc}]/u.test(value)) return false;
  try {
    if (kind === 'to') {
      if (!value.startsWith('/') || value.startsWith('//')) return false;
      const parsed = new URL(value, origin);
      return parsed.origin === origin && !parsed.pathname.startsWith('//');
    }

    const authority = /^https?:\/\/([^/?#]+)/i.exec(value)?.[1];
    if (!authority || authority.includes('@') || authority.endsWith(':')) return false;
    const parsed = new URL(value);
    return !!parsed.hostname && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

export function warnRejectedDestination() {
  if (process.env.NODE_ENV === 'development') {
    console.warn('Benthic blocked an invalid navigation destination.');
  }
}

export function safeMenuItem(item: AppMenuItem): AppMenuItem {
  if (
    (item.to !== undefined && (item.url !== undefined || !validDestination(item.to, 'to'))) ||
    (item.url !== undefined && !validDestination(item.url, 'url'))
  ) {
    warnRejectedDestination();
    return { ...item, disabled: true, to: undefined, url: undefined, command: undefined, items: undefined };
  }
  return item;
}

export function linkRel(target?: string, rel?: string) {
  if (target?.toLowerCase() !== '_blank') return rel;
  const tokens = (rel ?? '').split(/\s+/).filter((token) => token && !/^(opener|noopener|noreferrer)$/i.test(token));
  return [...tokens, 'noopener', 'noreferrer'].join(' ');
}
