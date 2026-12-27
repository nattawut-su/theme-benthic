# @nattawut-su/theme-benthic

Benthic React theme package powered natively by **Mantine v10 (`^10.0.0-alpha.1` peer dependencies)** with a responsive `AppShell` layout shell, 6 OKLCH presets, 6 menu types (`static` / `overlay` / `slim` / `slim-plus` / `horizontal` / `inline`), built-in `Spotlight` (`Ctrl+K`), `Notifications`, `Modals`, and split CSS exports for both standard and Tailwind CSS v4 hybrid projects.

แพ็กเกจที่ใช้ในแอปคือ `@nattawut-su/theme-benthic` ส่วน `theme-benthic-monorepo` เป็นชื่อ workspace ภายในสำหรับพัฒนาและทดสอบ ผู้พัฒนาแพ็กเกจใช้ `pnpm pack:theme` จาก root ของ workspace เพื่อสร้างไฟล์ .tgz

## Installation & Peer Dependencies

### 1. Configure GitHub Packages Registry (`.npmrc`)

`@nattawut-su/theme-benthic` is published to **GitHub Packages** (`https://npm.pkg.github.com`). Add a `.npmrc` file to your consumer project and set `NODE_AUTH_TOKEN` to a GitHub Personal Access Token with the `read:packages` scope:

```ini
# .npmrc
@nattawut-su:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

### 2. Install Package & Peer Dependencies

Install `@nattawut-su/theme-benthic` together with its required Mantine v10 peer dependencies (minimum **`^10.0.0-alpha.1`**):

```bash
pnpm add @nattawut-su/theme-benthic @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1
```

Optional Mantine packages (install only when your app uses them):

```bash
# Hooks
pnpm add @mantine/hooks@^10.0.0-alpha.1

# Charts (also add `@import '@mantine/charts/styles.layer.css';` in your global CSS)
pnpm add @mantine/charts@^10.0.0-alpha.1 recharts

# Data Grid (also add `@import '@mantine/data-grid/styles.layer.css';` in your global CSS)
pnpm add @mantine/data-grid@^10.0.0-alpha.1 @mantine/hooks@^10.0.0-alpha.1 @tanstack/react-table @tanstack/match-sorter-utils @tanstack/react-virtual
```

Import Mantine UI components, hooks, notifications, modals, spotlight, charts, and data-grid **directly from `@mantine/*`**. Import Layout Shell, `BenthicProvider`, theme presets, routing helpers, and `cn` from `@nattawut-su/theme-benthic`.

## Package Exports

| Entrypoint | Purpose |
| --- | --- |
| `@nattawut-su/theme-benthic` | Layout Shell (`Layout`, `AppTopbar`, `AppHorizontalMenu`, `AppSidebar`, `AppMenu`, `AppFooter`, `AppConfig`, `AppSpotlight`), `BenthicProvider`, Theme Presets, Routing helpers, and `cn` |
| `@nattawut-su/theme-benthic/next` | Next.js App Router version of `BenthicProvider` |
| `@nattawut-su/theme-benthic/server` | RSC-safe `BenthicColorSchemeScript`, `getBenthicHtmlProps`, `BENTHIC_COLOR_SCHEME_KEY`, `DEFAULT_STORAGE_KEY`, `mantineHtmlProps`, `DEFAULT_LAYOUT_CONFIG`, and `normalizeLayoutConfig` (no `"use client"`) |
| `@nattawut-su/theme-benthic/styles.css` | Standard layered CSS + Mantine `styles.layer.css` (`core`, `notifications`, `spotlight`) + Benthic tokens (works with or without Tailwind) |
| `@nattawut-su/theme-benthic/tailwind.css` | Opt-in Tailwind CSS v4 `@theme inline` + `@custom-variant dark` bridge |

## React + Vite

Import `@nattawut-su/theme-benthic/styles.css` once. The main entry requires neither Next.js nor React Router. Without a router, `BenthicProvider` uses browser links and full page navigation. Configure your host to serve the app on direct requests to its routes.

For SPA navigation, install React Router 7 in the app and pass a `BenthicRouter` to the provider inside `BrowserRouter`. This example displays the current path. Replace the title with your routes for real page content.

```tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router';
import { Title } from '@mantine/core';
import { BenthicProvider, Layout, type BenthicLinkProps } from '@nattawut-su/theme-benthic';
import '@nattawut-su/theme-benthic/styles.css';

function RouterLink({ href, ...props }: BenthicLinkProps) {
  return <Link to={href} {...props} />;
}

const menu = [{ label: 'Main', items: [
  { label: 'Dashboard', to: '/' },
  { label: 'Settings', to: '/settings' },
  { label: 'Account', items: [{ label: 'Profile', to: '/profile' }] },
]}];

function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (
    <BenthicProvider router={{ pathname, navigate, Link: RouterLink }}>
      <Layout menuModel={menu}>
        <Title>{pathname === '/' ? 'Dashboard' : pathname}</Title>
      </Layout>
    </BenthicProvider>
  );
}

createRoot(document.getElementById('root')!).render(<BrowserRouter><App /></BrowserRouter>);
```

For another router, pass its current pathname without query or hash, a `navigate(to, options?)` function supporting `options.replace` and a stable Link component. Forward the anchor props including ref, target and click handlers. Use `useRouting()` to access the adapter inside the provider.

## Quick Start (Next.js App Router)

### 1. Configure `next.config.ts`

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@nattawut-su/theme-benthic'],
  experimental: {
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@mantine/notifications',
      '@mantine/modals',
      '@mantine/spotlight',
      '@mantine/charts',
      '@mantine/data-grid',
    ],
  },
};

export default nextConfig;
```

### 2. Import Styles (`app/globals.css`)

**Tailwind CSS v4 Hybrid Project:**

```css
@layer theme, base, mantine, components, utilities;
@import 'tailwindcss';
@import '@nattawut-su/theme-benthic/styles.css';
/* Optional: only if your app installs @mantine/charts or @mantine/data-grid */
@import '@mantine/charts/styles.layer.css';
@import '@mantine/data-grid/styles.layer.css';
@import '@nattawut-su/theme-benthic/tailwind.css';
```

**Standard Next.js Project (No Tailwind):**

```css
@import '@nattawut-su/theme-benthic/styles.css';
/* Optional: only if your app installs @mantine/charts or @mantine/data-grid */
@import '@mantine/charts/styles.layer.css';
@import '@mantine/data-grid/styles.layer.css';
```

### 3. Wrap Root Layout (`app/layout.tsx`)

```tsx
import type { Metadata } from 'next';
import React from 'react';
import { BenthicColorSchemeScript, getBenthicHtmlProps } from '@nattawut-su/theme-benthic/server';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'My Benthic App',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" {...getBenthicHtmlProps()}>
      <head>
        <BenthicColorSchemeScript defaultColorScheme="light" />
      </head>
      <body>
        <BenthicProvider>{children}</BenthicProvider>
      </body>
    </html>
  );
}
```

### 4. Use `<Layout />` in Main Shell (`app/(main)/layout.tsx`)

```tsx
import React from 'react';
import { Home, Settings } from 'lucide-react';
import { Layout, type AppMenuItem } from '@nattawut-su/theme-benthic';

const menuModel: AppMenuItem[] = [
  {
    label: 'Home',
    items: [{ label: 'Dashboard', icon: <Home size={16} />, to: '/' }],
  },
  {
    label: 'Workspace',
    items: [{ label: 'Settings', icon: <Settings size={16} />, to: '/settings', badge: 'NEW' }],
  },
];

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <Layout menuModel={menuModel} brandName="BENTHIC" enableSpotlight>
      {children}
    </Layout>
  );
}
```

## Security and navigation

Use `to: '/settings#profile'` for internal navigation and `url: 'https://example.org'` for external links. Replace relative paths with root-relative paths and give scheme-relative URLs an explicit protocol. HTTP intranet URLs are supported. Do not combine both properties or embed credentials. Invalid entries are disabled without links or commands and excluded from Spotlight. Blank targets receive `noopener noreferrer`. Both `useRouting().Link` and `navigate` require internal paths, including with custom adapters.

Validate backend data and trusted domains in your application. Render plain text or sanitize rich HTML before use. Theme storage is for display preferences only. Use `configStorage={null}` to disable it and `configLocked` for fixed preferences. See the [security guide](https://github.com/nattawut-su/theme-benthic/blob/v0.2.0/docs/security.md) for deployment and rollback.

## Content Security Policy (optional)

Generate a fresh, unpredictable nonce for each HTML response on the server. Use the same value in the response policy, initial color scheme script and provider. The provider keeps the first value across client navigation. For overlay scroll locks it supplies the browser's `__webpack_nonce__` fallback if unset. If your bundler sets a nonce, use the same document value.

### Next.js App Router

The Showcase includes a complete [Proxy](https://github.com/nattawut-su/theme-benthic/blob/v0.2.0/apps/showcase/proxy.ts), [policy builder](https://github.com/nattawut-su/theme-benthic/blob/v0.2.0/apps/showcase/csp.ts) and [server layout](https://github.com/nattawut-su/theme-benthic/blob/v0.2.0/apps/showcase/app/layout.tsx). Production defaults to `report-only`, development and tests to `off`. Explicit `CSP_MODE` takes precedence. Restart the same dynamic build with `enforce` after testing or `report-only` to roll back. Never cache or replay HTML with a nonce.

```powershell
$env:CSP_MODE = 'report-only'
pnpm build
pnpm start
# After checking the browser console, stop the server and restart the dynamic build
$env:CSP_MODE = 'enforce'
pnpm start
```

The [Next.js Proxy](https://nextjs.org/docs/app/guides/content-security-policy) overwrites incoming `x-nonce` and request `Content-Security-Policy` so framework scripts get the nonce. On the response, send only `Content-Security-Policy-Report-Only` for observation or `Content-Security-Policy` for enforcement. The production policy uses this template with the generated nonce substituted.

```text
default-src 'self'; script-src 'self' 'nonce-{nonce}' 'strict-dynamic'; script-src-attr 'none'; style-src 'self' 'nonce-{nonce}'; style-src-elem 'self' 'nonce-{nonce}'; style-src-attr 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'
```

In the async server layout from Quick Start, import `headers` from `next/headers` and use the following when CSP is enabled.

```tsx
const nonce = (await headers()).get('x-nonce');
if (!nonce) throw new Error('Missing CSP nonce');
return (
  <html lang="en" {...mantineHtmlProps}>
    <head>
      <BenthicColorSchemeScript nonce={nonce} defaultColorScheme="light" />
    </head>
    <body>
      <BenthicProvider nonce={nonce}>{children}</BenthicProvider>
    </body>
  </html>
);
```

### React + Vite

Set [Vite html.cspNonce](https://vite.dev/guide/features.html#content-security-policy-csp) to a placeholder in the build configuration, e.g. `html: { cspNonce: 'BENTHIC_NONCE_PLACEHOLDER' }`. In your server or edge handler, substitute the fresh nonce in the trusted built HTML template before adding any user content. Set the matching response header. Vite supplies the nonce on a meta element and on generated tags. For client-rendered apps, read the DOM property in the entry module.

```tsx
import { BenthicProvider } from '@nattawut-su/theme-benthic';

const nonce = document.querySelector<HTMLMetaElement>('meta[property="csp-nonce"]')?.nonce;
if (!nonce) throw new Error('Missing CSP nonce');
createRoot(document.getElementById('root')!).render(
  <BenthicProvider nonce={nonce}><App /></BenthicProvider>
);
```

For SSR, also pass the value to `BenthicColorSchemeScript` in the document head. Static-only hosting cannot rotate a nonce per request. Use a response-transforming server or edge layer for this setup.

### Verification and limits

Check DevTools for violations during reload, navigation, theme changes and opening overlays. Check the response header against `element.nonce` on scripts and styles. Investigate the specific blocked resource before allowing another origin. Showcase uses local console diagnostics without a reporting endpoint. Development adds WebSocket support and script evaluation for HMR. Test enforcement with a production build.

Mantine emits HTML style attributes during SSR. The exception for [style-src-attr](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/style-src-attr) allows these attributes for the whole document. It does not authorize arbitrary inline style tags. Applications that forbid all inline attributes require additional changes.

## Backend Persistence & Manual Save Mode

By default, `BenthicProvider` persists `LayoutConfig` to `window.localStorage` under `benthic-layout-config` (`configSaveMode="auto"`). To persist user preferences to a backend API (e.g. Java Spring Boot / Quarkus REST API) or disable browser storage, pass `configStorage`, `configSaveMode`, and lifecycle callbacks:

- `configStorage?: BenthicConfigStorage | null` — pluggable sync/async `{ load, save, remove? }` adapter. Pass `null` to disable storage completely (no `localStorage` reads/writes). When `remove` is omitted, `resetLayoutConfig()` falls back to `save(defaultConfig)`.
- `configSaveMode?: 'auto' | 'manual'` — `'auto'` (default) saves on every change via a serial coalescing queue (preventing out-of-order `PUT` races); `'manual'` previews changes live and waits for `saveLayoutConfig()` or the **Save Changes** button in `AppConfig` (with **Discard**, **Reset to Defaults**, and an unsaved indicator dot on `AppTopbar`).
- `onConfigChange`, `onConfigReset`, `onStorageError` — callbacks fired only after persistence succeeds (or fails).
- `useLayout()` exposes `saveLayoutConfig()`, `discardLayoutConfig()`, `reloadLayoutConfig()`, `hasUnsavedConfig`, `isConfigLoading`, `isConfigSaving`, and `configError`. Changing `storageKey` (e.g. `storageKey={`user-${userId}`}`) or calling `reloadLayoutConfig()` re-fetches from `configStorage.load()` after login.

```tsx
'use client';

import { useMemo } from 'react';
import { notifications } from '@mantine/notifications';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next'; // or '@nattawut-su/theme-benthic' in Vite
import type { BenthicConfigStorage } from '@nattawut-su/theme-benthic';

export function AppProviders({
  userId,
  children,
}: {
  userId?: string;
  children: React.ReactNode;
}) {
  const javaStorage = useMemo<BenthicConfigStorage>(
    () => ({
      async load() {
        const res = await fetch('/api/v1/user/theme-config', { credentials: 'include' });
        if (res.status === 404) return null;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      },
      async save(config) {
        const res = await fetch('/api/v1/user/theme-config', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(config),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      },
      async remove() {
        const res = await fetch('/api/v1/user/theme-config', {
          method: 'DELETE',
          credentials: 'include',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      },
    }),
    []
  );

  return (
    <BenthicProvider
      storageKey={userId ? `user-${userId}` : 'guest'}
      configStorage={javaStorage}
      configSaveMode="manual"
      onConfigChange={() =>
        notifications.show({ title: 'Saved', message: 'Theme settings saved to server' })
      }
      onStorageError={(_error, operation) =>
        notifications.show({
          color: 'red',
          title: 'Sync failed',
          message: `Could not ${operation} theme settings`,
        })
      }
    >
      {children}
    </BenthicProvider>
  );
}
```

For Next.js SSR (preventing **both** color and `menuMode` layout shift), load user settings from a server-readable source (Cookie or Backend API) in your Server Component `app/layout.tsx`, sanitize with `normalizeLayoutConfig` from `@nattawut-su/theme-benthic/server`, and pass the same `initialConfig` to `getBenthicHtmlProps(initialConfig)`, `BenthicColorSchemeScript`, and `<BenthicProvider defaultConfig={initialConfig}>`.

> **Note on `localStorage` & `menuMode`:** `BenthicColorSchemeScript` + `styles.css` prevent color/topbar flashes (`--benthic-topbar-*` and `--mantine-primary-color-*`) before hydration even when using `localStorage`. However, the server cannot read `window.localStorage` during SSR, so switching `menuMode` (e.g. `static` → `slim` / `horizontal`) without Cookie or Backend SSR loading will still swap DOM structure after hydration.

## Single-Theme & Locked Configuration (`configLocked`)

Use `configLocked` on `BenthicProvider` when your app must enforce a single corporate theme or restrict specific fields:

- **Full lock (`configLocked` / `configLocked={true}`)**: locks all 6 fields to `defaultConfig`, skips `localStorage` and `configStorage`, enforces Mantine `forceColorScheme` (for `'light'` / `'dark'`), and hides configurator/color-scheme controls across `AppTopbar`, `AppConfig`, and `AppSpotlight` (`Ctrl+K`).
- **Partial lock (`configLocked={{ theme: true, topbarStyle: true }}`)**: pins only the locked fields to `defaultConfig` and hides their controls in `AppConfig` / `AppTopbar` / `AppSpotlight`, while unlocked fields remain customizable and persistable.

```tsx
// Next.js Root app/layout.tsx (Single fixed light theme without FOUC)
import { BenthicColorSchemeScript, getBenthicHtmlProps } from '@nattawut-su/theme-benthic/server';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next';

const FIXED_CONFIG = {
  theme: 'indigo',
  colorScheme: 'light',
  menuMode: 'static',
  topbarStyle: 'surface',
} as const;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" {...getBenthicHtmlProps(FIXED_CONFIG)}>
      <head>
        <BenthicColorSchemeScript
          defaultColorScheme={FIXED_CONFIG.colorScheme}
          defaultTheme={FIXED_CONFIG.theme}
          defaultTopbarStyle={FIXED_CONFIG.topbarStyle}
          lockedConfig
        />
      </head>
      <body>
        <BenthicProvider defaultConfig={FIXED_CONFIG} configLocked>
          {children}
        </BenthicProvider>
      </body>
    </html>
  );
}
```

## DataGrid (`@mantine/data-grid`)

Use the official **`@mantine/data-grid`** package (built on TanStack Table v9) directly in your app when you need sorting, filtering, pagination, column visibility/resizing/menu, CSV/Excel/Print export, row selection, virtualization, or server-side modes. Load `@mantine/data-grid/styles.layer.css` after `@nattawut-su/theme-benthic/styles.css`.

```tsx
import {
  DataGrid,
  type DataGridColumnDef,
  selectFilterFn,
  textFilterFn,
  useDataGrid,
} from '@mantine/data-grid';

interface User {
  id: string;
  name: string;
  role: 'admin' | 'member';
}

const columns: DataGridColumnDef<User>[] = [
  { accessorKey: 'name', header: 'Name', filterFn: textFilterFn },
  { accessorKey: 'role', header: 'Role', filterFn: selectFilterFn },
];

export function UsersGrid({ users }: { users: User[] }) {
  const store = useDataGrid({
    data: users,
    columns,
    getRowId: (row) => row.id,
    withSorting: true,
    withFiltering: true,
    withGlobalFilter: true,
    withRowSelection: true,
    pageSize: 10,
  });

  return (
    <DataGrid store={store} selectOnRowClick stickyHeader height={480}>
      <DataGrid.Toolbar>
        <DataGrid.GlobalFilter />
        <DataGrid.TextFilter column="name" />
        <DataGrid.SelectFilter column="role" data={['admin', 'member']} />
        <DataGrid.ClearFilters />
      </DataGrid.Toolbar>
      <DataGrid.Footer />
    </DataGrid>
  );
}
```

## API Reference

### `<BenthicProvider />` Props

Available on `@nattawut-su/theme-benthic` (and `@nattawut-su/theme-benthic/next` with `router` pre-wired):

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultConfig` | `Partial<LayoutConfig>` | `DEFAULT_LAYOUT_CONFIG` | Initial/fallback config (also enforced for locked fields) |
| `storageKey` | `string` | `'benthic-layout-config'` | `localStorage` key, or user/session reload identity key for custom `configStorage` |
| `configStorage` | `BenthicConfigStorage \| null` | `localStorage` adapter | Pluggable sync/async `{ load, save, remove? }`; pass `null` to disable storage completely |
| `configSaveMode` | `'auto' \| 'manual'` | `'auto'` | `'auto'` persists via serial coalescing queue; `'manual'` batches edits behind **Save Changes** |
| `configLocked` | `boolean \| Partial<Record<keyof LayoutConfig, boolean>>` | `false` | Lock all fields (`true`) or specific fields (`{ theme: true, topbarStyle: true }`) |
| `onConfigChange` | `(config: LayoutConfig) => void` | — | Fires only after persistence succeeds (not on initial load, draft edit, or error) |
| `onConfigReset` | `(config: LayoutConfig) => void` | — | Fires only after `resetLayoutConfig()` succeeds |
| `onStorageError` | `(error: unknown, op: 'load' \| 'save' \| 'remove') => void` | — | Error hook for failed `configStorage` operations |
| `router` | `BenthicRouter` | Browser links | SPA router adapter (`{ pathname, navigate, Link }`) for Vite/SPA apps |
| `notificationsProps` | `NotificationsProps` | `{ position: 'top-right' }` | Forwarded to Mantine `<Notifications />` |
| `nonce` | `string` | — | Document nonce for Mantine style tags and scroll locks |
| `themeOverrides` | `MantineThemeOverride` | — | Merged into `createBenthicTheme()` |

### `<Layout />` Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `menuModel` | `AppMenuItem[]` | — | Navigation tree (`to` for internal routes, `url` for external links) |
| `brandName` | `string` | `'BENTHIC'` | Brand label in topbar and default footer |
| `brandLogo` | `ReactNode` | Monogram badge | Custom logo node in topbar |
| `footer` | `ReactNode` | `<AppFooter />` | Custom footer replacement |
| `topbarActions` | `ReactNode` | — | Extra action buttons in topbar |
| `userMenu` | `ReactNode` | — | User account menu slot in topbar |
| `enableSpotlight` | `boolean` | `true` | Enables `Ctrl+K` / `/` Command Spotlight |
| `spotlightActions` | `(SpotlightActionData \| SpotlightActionGroupData)[]` | — | Additional Spotlight actions/groups |
| `showConfigButton` | `boolean` | `true` | Shows configurator button/drawer and Spotlight config actions |
| `showColorSchemeToggle` | `boolean` | `true` | Shows Light/Dark toggle in topbar and Spotlight |

### `useLayout()` Return Value

| Member | Type | Purpose |
| --- | --- | --- |
| `layoutConfig` / `setLayoutConfig` | `LayoutConfig` / setter | Effective config (live preview in `manual` mode; respects `lockedConfig`) |
| `saveLayoutConfig()` | `() => Promise<boolean>` | Persists current config via `configStorage.save` |
| `discardLayoutConfig()` | `() => void` | Reverts unsaved draft edits (and `colorScheme`) to last committed config |
| `resetLayoutConfig()` | `() => Promise<boolean>` | Pessimistic reset via `configStorage.remove` (or `save(defaultConfig)` fallback) |
| `reloadLayoutConfig()` | `() => Promise<LayoutConfig>` | Re-runs `configStorage.load()` (e.g. right after login) |
| `configSaveMode` | `'auto' \| 'manual'` | Active save mode |
| `lockedConfig` / `isConfigFullyLocked` | `Readonly<LockedLayoutConfig>` / `boolean` | Per-field and full lock state |
| `hasUnsavedConfig` | `boolean` | `true` when current config differs from last saved config |
| `isConfigLoading` / `isConfigSaving` | `boolean` | Async load and save/reset status flags |
| `configError` | `unknown` | Last storage error (`null` when healthy) |
| `layoutState` / `onMenuToggle` / `openConfigSidebar` / `closeConfigSidebar` | state & handlers | Transient navigation drawer and configurator visibility controls |

### Benthic CSS Tokens (`@nattawut-su/theme-benthic/styles.css`)

| Token | Role |
| --- | --- |
| `--benthic-main-bg`, `--benthic-surface-bg` | Main canvas and surface backgrounds |
| `--benthic-sidebar-bg`, `--benthic-sidebar-border` | Sidebar surface and divider border |
| `--benthic-topbar-bg`, `--benthic-topbar-fg`, `--benthic-topbar-muted`, `--benthic-topbar-hover`, `--benthic-topbar-border` | Topbar colors (adapts to dark mode, 6 presets, and `surface` style) |
| `--benthic-inline-active-fg`, `--benthic-inline-active-indicator` | Active link text and underline in `inline` menu mode |

## AI Coding Guide / Consumer Rules

You can point AI coding assistants to `node_modules/@nattawut-su/theme-benthic/llms.txt` or copy this snippet into your consumer project's `AGENTS.md`, `CLAUDE.md`, or `.cursorrules`:

```markdown
## UI Theme & Mantine v10 Rules

- **Package boundaries**:
  - Import Mantine UI components and APIs directly from `@mantine/core`, `@mantine/notifications`, `@mantine/modals`, `@mantine/spotlight` (required peer dependencies, minimum `^10.0.0-alpha.1`), and optional `@mantine/hooks`, `@mantine/charts`, or `@mantine/data-grid` when installed.
  - Import Benthic Layout Shell (`Layout`, `AppConfig`, `useLayout`), theme presets (`createBenthicTheme`), config helpers (`normalizeLayoutConfig`, `createLocalStorageConfigStorage`), and `cn` from `@nattawut-su/theme-benthic`.
  - In Next.js App Router, import `BenthicProvider` from `@nattawut-su/theme-benthic/next` and `BenthicColorSchemeScript` / `mantineHtmlProps` / `normalizeLayoutConfig` from `@nattawut-su/theme-benthic/server` (keep Root `app/layout.tsx` as a Server Component; wrap `<BenthicProvider>` in a `'use client'` `AppProviders` component when passing `configStorage` or callbacks).
- **Persistence & Theme Locking**:
  - Use `configStorage` (`{ load, save, remove? }`) + `configSaveMode="manual"` for backend API persistence; change `storageKey` (e.g. `user-${userId}`) or call `useLayout().reloadLayoutConfig()` after login; pass `configStorage={null}` to disable `localStorage`.
  - Use `configLocked` (`true` for a single fixed theme, or `{ theme: true, topbarStyle: true }` for partial locking) and pair full light/dark lock with `<BenthicColorSchemeScript forceColorScheme="light" />` in `<head>`.
- **Styles**:
  - Load `@nattawut-su/theme-benthic/styles.css` once (includes Mantine `core`, `notifications`, and `spotlight` layered CSS + Benthic tokens).
  - If using `@mantine/charts` or `@mantine/data-grid`, add `@import '@mantine/charts/styles.layer.css';` / `@import '@mantine/data-grid/styles.layer.css';` after `@nattawut-su/theme-benthic/styles.css`.
  - For Tailwind CSS v4 hybrid apps, keep `@layer theme, base, mantine, components, utilities;` first and load `@nattawut-su/theme-benthic/tailwind.css` after Mantine styles.
- **Mantine v10 API notes (breaking changes vs v7/v8)**:
  - `Grid` uses `gap` (not `gutter`).
  - `Collapse` uses `expanded` (not `in`).
  - `Tree` uses `store` (not `tree`).
  - `NavLink` without `href` renders a `<button>` by default.
```
