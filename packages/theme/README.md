# @nack/theme-benthic

Benthic React theme package powered natively by **Mantine v10 (`^10.0.0-alpha.1` peer dependencies)** with a responsive `AppShell` layout shell, 6 OKLCH presets, 6 menu types (`static` / `overlay` / `slim` / `slim-plus` / `horizontal` / `inline`), built-in `Spotlight` (`Ctrl+K`), `Notifications`, `Modals`, and split CSS exports for both standard and Tailwind CSS v4 hybrid projects.

แพ็กเกจที่ใช้ในแอปคือ `@nack/theme-benthic` ส่วน `theme-benthic-monorepo` เป็นชื่อ workspace ภายในสำหรับพัฒนาและทดสอบ ผู้พัฒนาแพ็กเกจใช้ `pnpm pack:theme` จาก root ของ workspace เพื่อสร้างไฟล์ .tgz

## Installation & Peer Dependencies

Install `@nack/theme-benthic` together with its required Mantine v10 peer dependencies (minimum **`^10.0.0-alpha.1`**):

```bash
pnpm add @nack/theme-benthic @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1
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

Import Mantine UI components, hooks, notifications, modals, spotlight, charts, and data-grid **directly from `@mantine/*`**. Import Layout Shell, `BenthicProvider`, theme presets, routing helpers, and `cn` from `@nack/theme-benthic`.

## Package Exports

| Entrypoint | Purpose |
| --- | --- |
| `@nack/theme-benthic` | Layout Shell (`Layout`, `AppTopbar`, `AppHorizontalMenu`, `AppSidebar`, `AppMenu`, `AppFooter`, `AppConfig`, `AppSpotlight`), `BenthicProvider`, Theme Presets, Routing helpers, and `cn` |
| `@nack/theme-benthic/next` | Next.js App Router version of `BenthicProvider` |
| `@nack/theme-benthic/server` | RSC-safe `BenthicColorSchemeScript`, `BENTHIC_COLOR_SCHEME_KEY`, and `mantineHtmlProps` (no `"use client"`) |
| `@nack/theme-benthic/styles.css` | Standard layered CSS + Mantine `styles.layer.css` (`core`, `notifications`, `spotlight`) + Benthic tokens (works with or without Tailwind) |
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
import { Title } from '@mantine/core';
import { BenthicProvider, Layout, type BenthicLinkProps } from '@nack/theme-benthic';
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
@import '@nack/theme-benthic/styles.css';
/* Optional: only if your app installs @mantine/charts or @mantine/data-grid */
@import '@mantine/charts/styles.layer.css';
@import '@mantine/data-grid/styles.layer.css';
@import '@nack/theme-benthic/tailwind.css';
```

**Standard Next.js Project (No Tailwind):**

```css
@import '@nack/theme-benthic/styles.css';
/* Optional: only if your app installs @mantine/charts or @mantine/data-grid */
@import '@mantine/charts/styles.layer.css';
@import '@mantine/data-grid/styles.layer.css';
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

## DataGrid (`@mantine/data-grid`)

Use the official **`@mantine/data-grid`** package (built on TanStack Table v9) directly in your app when you need sorting, filtering, pagination, column visibility/resizing/menu, CSV/Excel/Print export, row selection, virtualization, or server-side modes. Load `@mantine/data-grid/styles.layer.css` after `@nack/theme-benthic/styles.css`.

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

## AI Coding Guide / Consumer Rules

Copy this snippet into your consumer project's `AGENTS.md`, `CLAUDE.md`, or `.cursorrules` so AI coding assistants use `@nack/theme-benthic` and Mantine v10 accurately:

```markdown
## UI Theme & Mantine v10 Rules

- **Package boundaries**:
  - Import Mantine UI components and APIs directly from `@mantine/core`, `@mantine/notifications`, `@mantine/modals`, `@mantine/spotlight` (required peer dependencies, minimum `^10.0.0-alpha.1`), and optional `@mantine/hooks`, `@mantine/charts`, or `@mantine/data-grid` when installed.
  - Import Benthic Layout Shell (`Layout`, `AppConfig`, `useLayout`), theme presets (`createBenthicTheme`), and `cn` from `@nack/theme-benthic`.
  - In Next.js App Router, import `BenthicProvider` from `@nack/theme-benthic/next` and `BenthicColorSchemeScript` / `mantineHtmlProps` from `@nack/theme-benthic/server` (keep Root `app/layout.tsx` as a Server Component).
- **Styles**:
  - Load `@nack/theme-benthic/styles.css` once (includes Mantine `core`, `notifications`, and `spotlight` layered CSS + Benthic tokens).
  - If using `@mantine/charts` or `@mantine/data-grid`, add `@import '@mantine/charts/styles.layer.css';` / `@import '@mantine/data-grid/styles.layer.css';` after `@nack/theme-benthic/styles.css`.
  - For Tailwind CSS v4 hybrid apps, keep `@layer theme, base, mantine, components, utilities;` first and load `@nack/theme-benthic/tailwind.css` after Mantine styles.
- **Mantine v10 API notes (breaking changes vs v7/v8)**:
  - `Grid` uses `gap` (not `gutter`).
  - `Collapse` uses `expanded` (not `in`).
  - `Tree` uses `store` (not `tree`).
  - `NavLink` without `href` renders a `<button>` by default.
```
