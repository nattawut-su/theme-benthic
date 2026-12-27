'use client';

import React from 'react';
import { Badge, Card, Code, Group, List, Stack, Text, Title } from '@mantine/core';

const installSnippet = `pnpm add @nattawut-su/theme-benthic @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1`;

const globalsSnippet = `@layer theme, base, mantine, components, utilities;
@import 'tailwindcss';
@import '@nattawut-su/theme-benthic/styles.css';
/* Optional: only if your app installs @mantine/charts or @mantine/data-grid */
@import '@mantine/charts/styles.layer.css';
@import '@mantine/data-grid/styles.layer.css';
@import '@nattawut-su/theme-benthic/tailwind.css';`;

const rootLayoutSnippet = `import { BenthicColorSchemeScript, mantineHtmlProps } from '@nattawut-su/theme-benthic/server';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next';
import './globals.css';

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
}`;

const dataGridSnippet = `import { DataGrid, type DataGridColumnDef, selectFilterFn, textFilterFn, useDataGrid } from '@mantine/data-grid';

const columns: DataGridColumnDef<Customer>[] = [
  { accessorKey: 'name', header: 'Customer', filterFn: textFilterFn },
  { accessorKey: 'status', header: 'Status', filterFn: selectFilterFn },
];

const store = useDataGrid({
  data: customers,
  columns,
  getRowId: (row) => String(row.id),
  withSorting: true,
  withFiltering: true,
  withGlobalFilter: true,
  withRowSelection: true,
  pageSize: 10,
});

<DataGrid store={store} stickyHeader height={480} selectOnRowClick>
  <DataGrid.Toolbar>
    <DataGrid.GlobalFilter />
    <DataGrid.TextFilter column="name" />
    <DataGrid.SelectFilter column="status" data={['qualified', 'new', 'renewal']} />
    <DataGrid.ClearFilters />
  </DataGrid.Toolbar>
  <DataGrid.Footer />
</DataGrid>;`;

export default function DocumentationPage() {
  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <div>
          <Title order={3}>Documentation</Title>
          <Text size="sm" c="dimmed">
            Getting started with @nattawut-su/theme-benthic and Mantine v10 alpha
          </Text>
        </div>
        <Badge variant="light" size="lg">
          Mantine 10.0.0-alpha.1
        </Badge>
      </Group>

      <Card padding="lg" radius="md">
        <Title order={5} mb="xs">
          1. Installation
        </Title>
        <Text size="sm" c="dimmed" mb="sm">
          Install `@nattawut-su/theme-benthic` together with its required Mantine v10 peer dependencies (`^10.0.0-alpha.1` for
          `core`, `notifications`, `modals`, `spotlight`). Install optional packages such as `@mantine/hooks`,
          `@mantine/charts` + `recharts`, or `@mantine/data-grid` + `@tanstack/*` separately only when needed.
        </Text>
        <Code block>{installSnippet}</Code>
      </Card>

      <Card padding="lg" radius="md">
        <Title order={5} mb="xs">
          2. CSS Setup (Hybrid Tailwind v4 or Standard Next.js)
        </Title>
        <Text size="sm" c="dimmed" mb="sm">
          Import `styles.css` (plus optional `tailwind.css` bridge for Tailwind CSS v4 projects). Because the theme
          package itself uses Mantine Style Props + CSS, you do not need any Tailwind `@source` directive.
        </Text>
        <Code block>{globalsSnippet}</Code>
      </Card>

      <Card padding="lg" radius="md">
        <Title order={5} mb="xs">
          3. Root Layout (Server Component)
        </Title>
        <Text size="sm" c="dimmed" mb="sm">
          Import `BenthicColorSchemeScript` from the RSC-safe `/server` subpath and wrap your app in `BenthicProvider`.
        </Text>
        <Code block>{rootLayoutSnippet}</Code>
      </Card>

      <Card padding="lg" radius="md">
        <Title order={5} mb="sm">
          Included Entrypoints
        </Title>
        <List size="sm" spacing="xs">
          <List.Item>
            <Code>@nattawut-su/theme-benthic</Code> — Layout Shell (`AppShell` 3 modes), `BenthicProvider`, `AppConfig`,
            `AppSpotlight`, OKLCH presets, routing helpers, and `cn`
          </List.Item>
          <List.Item>
            <Code>@nattawut-su/theme-benthic/next</Code> — Next.js App Router provider for links and navigation
          </List.Item>
          <List.Item>
            <Code>@nattawut-su/theme-benthic/server</Code> — Server-safe `BenthicColorSchemeScript` and `mantineHtmlProps`
          </List.Item>
          <List.Item>
            <Code>@nattawut-su/theme-benthic/styles.css</Code> &amp; <Code>/tailwind.css</Code> — Layered CSS (with core,
            notifications &amp; spotlight Mantine layers) and Tailwind v4 token bridge
          </List.Item>
          <List.Item>
            <Code>@mantine/*</Code> — Import UI components, hooks, notifications, modals, spotlight, charts, and
            data-grid directly from Mantine v10 packages
          </List.Item>
        </List>
      </Card>

      <Card padding="lg" radius="md">
        <Title order={5} mb="xs">
          4. DataGrid Usage (@mantine/data-grid)
        </Title>
        <Text size="sm" c="dimmed" mb="sm">
          Install optional <Code>@mantine/data-grid</Code> alongside <Code>@mantine/hooks</Code> and its TanStack peers
          (<Code>@tanstack/react-table</Code>, <Code>@tanstack/match-sorter-utils</Code>,{' '}
          <Code>@tanstack/react-virtual</Code>), import <Code>@mantine/data-grid/styles.layer.css</Code>, and use{' '}
          <Code>useDataGrid</Code> + <Code>DataGrid</Code> directly.
        </Text>
        <Code block>{dataGridSnippet}</Code>
      </Card>
    </Stack>
  );
}
