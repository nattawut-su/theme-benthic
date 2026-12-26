'use client';

import React from 'react';
import { Badge, Card, Code, Group, List, Stack, Text, Title } from '@mantine/core';

const installSnippet = `pnpm add @nack/theme-benthic @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1`;

const globalsSnippet = `@layer theme, base, mantine, components, utilities;
@import 'tailwindcss';
@import '@nack/theme-benthic/styles.css';
/* Optional: only if your app installs @mantine/charts */
@import '@mantine/charts/styles.layer.css';
@import '@nack/theme-benthic/tailwind.css';`;

const rootLayoutSnippet = `import { BenthicColorSchemeScript, mantineHtmlProps } from '@nack/theme-benthic/server';
import { BenthicProvider } from '@nack/theme-benthic/next';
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

const dataGridSnippet = `import { DataGrid, type DataGridColumnDef } from '@nack/theme-benthic';

const columns: DataGridColumnDef<Customer>[] = [
  { accessorKey: 'name', header: 'Customer', meta: { filterVariant: 'text' } },
  {
    accessorKey: 'status',
    header: 'Status',
    meta: { filterVariant: 'select', filterOptions: ['qualified', 'new', 'renewal'] },
  },
];

<DataGrid
  data={customers}
  columns={columns}
  getRowId={(row) => String(row.id)}
  selectionMode="multi"
  selectOnRowClick
  stickyHeader
  maxHeight={480}
/>;`;

export default function DocumentationPage() {
  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <div>
          <Title order={3}>Documentation</Title>
          <Text size="sm" c="dimmed">
            Getting started with @nack/theme-benthic and Mantine v10 alpha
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
          Install `@nack/theme-benthic` together with its required Mantine v10 peer dependencies (`^10.0.0-alpha.1` for
          `core`, `notifications`, `modals`, `spotlight`). Install `@mantine/hooks` or `@mantine/charts` + `recharts`
          separately only when needed.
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
            <Code>@nack/theme-benthic</Code> — Layout Shell (`AppShell` 3 modes), `BenthicProvider`, `DataGrid`
            (TanStack Table v9), `AppConfig`, `AppSpotlight`, OKLCH presets, routing helpers, and `cn`
          </List.Item>
          <List.Item>
            <Code>@nack/theme-benthic/next</Code> — Next.js App Router provider for links and navigation
          </List.Item>
          <List.Item>
            <Code>@nack/theme-benthic/server</Code> — Server-safe `BenthicColorSchemeScript` and `mantineHtmlProps`
          </List.Item>
          <List.Item>
            <Code>@nack/theme-benthic/styles.css</Code> &amp; <Code>/tailwind.css</Code> — Layered CSS (with core,
            notifications &amp; spotlight Mantine layers) and Tailwind v4 token bridge
          </List.Item>
          <List.Item>
            <Code>@mantine/*</Code> — Import UI components, hooks, notifications, modals, spotlight, and charts
            directly from Mantine v10 packages
          </List.Item>
        </List>
      </Card>

      <Card padding="lg" radius="md">
        <Title order={5} mb="xs">
          4. DataGrid Usage
        </Title>
        <Text size="sm" c="dimmed" mb="sm">
          Use <Code>DataGrid</Code> from the main entry for enterprise tables with client or server-side pagination,
          sorting, toggleable column filters, density, column visibility, <Code>selectOnRowClick</Code>, and i18n{' '}
          <Code>labels</Code>.
        </Text>
        <Code block>{dataGridSnippet}</Code>
      </Card>
    </Stack>
  );
}
