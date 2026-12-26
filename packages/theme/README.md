# @nack/theme-benthic

Benthic React theme package powered natively by **Mantine v10 Alpha (`10.0.0-alpha.1`)** with a responsive `AppShell` layout shell, 6 OKLCH presets, 3 sidebar modes (`static` / `overlay` / `mini` rail with flyouts), built-in `Spotlight` (`Ctrl+K`), `Notifications`, `Modals`, `Charts`, and split CSS exports for both standard and Tailwind CSS v4 hybrid projects.

แพ็กเกจที่ใช้ในแอปคือ `@nack/theme-benthic` ส่วน `theme-benthic-monorepo` เป็นชื่อ workspace ภายในสำหรับพัฒนาและทดสอบ ผู้พัฒนาแพ็กเกจใช้ `pnpm pack:theme` จาก root ของ workspace เพื่อสร้างไฟล์ .tgz

## Package Exports

| Entrypoint | Purpose |
| --- | --- |
| `@nack/theme-benthic` | Layout Shell, `BenthicProvider`, `DataGrid` (TanStack Table v9), Theme Presets, `cn`, and direct Mantine v10 (`core`, `notifications`, `modals`, `spotlight`) re-exports |
| `@nack/theme-benthic/next` | Next.js App Router version of `BenthicProvider` |
| `@nack/theme-benthic/server` | RSC-safe `BenthicColorSchemeScript` and `mantineHtmlProps` (no `"use client"`) |
| `@nack/theme-benthic/charts` | Direct re-exports from `@mantine/charts` |
| `@nack/theme-benthic/hooks` | Direct re-exports from `@mantine/hooks` |
| `@nack/theme-benthic/styles.css` | Standard layered CSS + Mantine `styles.layer.css` + Benthic tokens (works with or without Tailwind) |
| `@nack/theme-benthic/tailwind.css` | Opt-in Tailwind CSS v4 `@theme inline` + `@custom-variant dark` bridge |

## Migration from @nack/theme-next-benthic

1. Replace the old dependency with `@nack/theme-benthic` and update imports, CSS paths and build filters. There is no alias for the old package. Use React and React DOM `^19.2.0`.
2. In Next.js App Router (Next.js >=15), change the root provider import to `@nack/theme-benthic/next`. Replace any root `LayoutProvider` shorthand with this `BenthicProvider`. Keep Layout, components and hooks such as `useLayout` on the main entry. Keep `/server` for the color scheme script.
3. Keep existing menu models, storage keys and theme settings. Internal links use `to`, external links use `url`.

## React + Vite

Import `@nack/theme-benthic/styles.css` once. The main entry requires neither Next.js nor React Router. Without a router, `BenthicProvider` uses browser links and full page navigation. Configure your host to serve the app on direct requests to its routes.

For SPA navigation, install React Router 7 in the app and pass a `BenthicRouter` to the provider inside `BrowserRouter`. This example displays the current path. Replace the title with your routes for real page content.

```tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router';
import { BenthicProvider, Layout, Title, type BenthicLinkProps } from '@nack/theme-benthic';
import '@nack/theme-benthic/styles.css';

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
  transpilePackages: ['@nack/theme-benthic'],
  experimental: {
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@mantine/notifications',
      '@mantine/modals',
      '@mantine/spotlight',
      '@mantine/charts',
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
@import '@nack/theme-benthic/styles.css';
@import '@nack/theme-benthic/tailwind.css';
```

**Standard Next.js Project (No Tailwind):**

```css
@import '@nack/theme-benthic/styles.css';
```

### 3. Wrap Root Layout (`app/layout.tsx`)

```tsx
import type { Metadata } from 'next';
import React from 'react';
import { BenthicColorSchemeScript, mantineHtmlProps } from '@nack/theme-benthic/server';
import { BenthicProvider } from '@nack/theme-benthic/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'My Benthic App',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" {...mantineHtmlProps}>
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
import { Layout, type AppMenuItem } from '@nack/theme-benthic';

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

## DataGrid (`@nack/theme-benthic`)

`DataGrid` combines **TanStack Table v9** with **Mantine v10 `Table`** and Benthic CSS tokens (no Tailwind required). It supports both client-side and server-side (`manualPagination`, `manualSorting`, `manualFiltering`, `rowCount`) modes, debounced global search, toggleable per-column `text`/`select` filters, single/multi sorting, column visibility, row density, `selectionMode` (`'none' | 'single' | 'multi'`), `selectOnRowClick`, `bulkActions`, `rowActions`, `isLoading`/`error`/`onRetry`, and full i18n overrides via `labels`.

```tsx
import { DataGrid, type DataGridColumnDef } from '@nack/theme-benthic';

interface User {
  id: string;
  name: string;
  role: 'admin' | 'member';
}

const columns: DataGridColumnDef<User>[] = [
  { accessorKey: 'name', header: 'Name', meta: { filterVariant: 'text' } },
  {
    accessorKey: 'role',
    header: 'Role',
    meta: { filterVariant: 'select', filterOptions: ['admin', 'member'] },
  },
];

export function UsersGrid({ users }: { users: User[] }) {
  return (
    <DataGrid
      data={users}
      columns={columns}
      getRowId={(row) => row.id}
      selectionMode="multi"
      selectOnRowClick
      stickyHeader
      maxHeight={480}
    />
  );
}
```
