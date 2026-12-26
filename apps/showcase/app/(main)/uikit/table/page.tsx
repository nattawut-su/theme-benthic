'use client';

import React from 'react';
import Link from 'next/link';
import {
  Alert,
  Badge,
  Button,
  Card,
  Grid,
  Group,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { ArrowRight, TableProperties } from 'lucide-react';

interface OceanZone {
  zone: string;
  depth: string;
  temperature: string;
  light: 'High' | 'Low' | 'None';
}

interface InvoiceLine {
  item: string;
  sku: string;
  qty: number;
  unitPrice: number;
}

const OCEAN_ZONES: OceanZone[] = [
  { zone: 'Epipelagic (Sunlight)', depth: '0 – 200 m', temperature: '20 °C', light: 'High' },
  { zone: 'Mesopelagic (Twilight)', depth: '200 – 1,000 m', temperature: '10 °C', light: 'Low' },
  { zone: 'Bathypelagic (Midnight)', depth: '1,000 – 4,000 m', temperature: '4 °C', light: 'None' },
  { zone: 'Abyssopelagic (Abyss)', depth: '4,000 – 6,000 m', temperature: '2 °C', light: 'None' },
  { zone: 'Hadalpelagic (Trenches)', depth: '6,000 – 11,000 m', temperature: '1 °C', light: 'None' },
];

const INVOICE_LINES: InvoiceLine[] = [
  { item: 'Benthic Theme Enterprise License', sku: 'BN-ENT-01', qty: 1, unitPrice: 1200 },
  { item: 'Design System Onboarding Workshop', sku: 'BN-WRK-02', qty: 2, unitPrice: 450 },
  { item: 'Priority Support (Annual)', sku: 'BN-SUP-12', qty: 1, unitPrice: 600 },
];

const LOG_SERVICES = ['auth-gateway', 'billing-api', 'search-index'] as const;

const STICKY_LOG_ROWS = Array.from({ length: 14 }, (_, idx) => ({
  id: `EVT-${String(1001 + idx)}`,
  service: LOG_SERVICES[idx % LOG_SERVICES.length],
  region: idx % 2 === 0 ? 'ap-southeast-1' : 'us-east-1',
  latency: `${18 + ((idx * 13) % 95)} ms`,
  status: idx % 5 === 0 ? 'Degraded' : 'Healthy',
}));

const LIGHT_BADGE_COLOR: Record<OceanZone['light'], string> = {
  High: 'teal',
  Low: 'orange',
  None: 'gray',
};

export default function TableDemoPage() {
  const invoiceSubtotal = INVOICE_LINES.reduce((acc, row) => acc + row.qty * row.unitPrice, 0);

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Table</Title>
        <Text size="sm" c="dimmed">
          Lightweight Mantine v10 Table primitives for static summaries, reports, and compact
          tabular views
        </Text>
      </div>

      <Alert
        variant="light"
        icon={<TableProperties size={16} />}
        title="Need sorting, column filters, pagination, or row selection?"
      >
        <Group justify="space-between" align="center" gap="sm" wrap="wrap">
          <Text size="sm">
            Use <strong>DataGrid</strong> from <code>@mantine/data-grid</code> for interactive
            enterprise grids with sorting, filtering, export, and row selection.
          </Text>
          <Button
            component={Link}
            href="/uikit/data-grid"
            size="xs"
            variant="light"
            rightSection={<ArrowRight size={14} />}
          >
            Open Data Grid Showcase
          </Button>
        </Group>
      </Alert>

      <Grid gap="lg">
        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Card padding="lg" radius="md" h="100%">
            <Title order={5} mb={4}>
              Basic &amp; Striped
            </Title>
            <Text size="xs" c="dimmed" mb="md">
              Standard Mantine Table with <code>striped</code> and <code>highlightOnHover</code>
            </Text>

            <Table.ScrollContainer minWidth={420}>
              <Table striped highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Ocean Zone</Table.Th>
                    <Table.Th>Depth</Table.Th>
                    <Table.Th>Avg Temp</Table.Th>
                    <Table.Th>Light</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {OCEAN_ZONES.map((row) => (
                    <Table.Tr key={row.zone}>
                      <Table.Td fw={500}>{row.zone}</Table.Td>
                      <Table.Td>{row.depth}</Table.Td>
                      <Table.Td>{row.temperature}</Table.Td>
                      <Table.Td>
                        <Badge size="xs" variant="light" color={LIGHT_BADGE_COLOR[row.light]}>
                          {row.light}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Card padding="lg" radius="md" h="100%">
            <Title order={5} mb={4}>
              Bordered with Caption &amp; Summary Footer
            </Title>
            <Text size="xs" c="dimmed" mb="md">
              Uses <code>withTableBorder</code>, <code>withColumnBorders</code>,{' '}
              <code>Table.Tfoot</code>, and <code>Table.Caption</code>
            </Text>

            <Table.ScrollContainer minWidth={420}>
              <Table withTableBorder withColumnBorders verticalSpacing="sm">
                <Table.Caption>Invoice summary in USD (net 30)</Table.Caption>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Item</Table.Th>
                    <Table.Th>SKU</Table.Th>
                    <Table.Th ta="right">Qty</Table.Th>
                    <Table.Th ta="right">Total</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {INVOICE_LINES.map((line) => (
                    <Table.Tr key={line.sku}>
                      <Table.Td fw={500}>{line.item}</Table.Td>
                      <Table.Td>
                        <Text size="xs" c="dimmed" ff="monospace">
                          {line.sku}
                        </Text>
                      </Table.Td>
                      <Table.Td ta="right">{line.qty}</Table.Td>
                      <Table.Td ta="right">
                        <Text size="sm" ff="monospace">
                          ${(line.qty * line.unitPrice).toLocaleString('en-US')}
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
                <Table.Tfoot>
                  <Table.Tr>
                    <Table.Th colSpan={3} ta="right">
                      Subtotal
                    </Table.Th>
                    <Table.Th ta="right">
                      <Text size="sm" fw={700} ff="monospace">
                        ${invoiceSubtotal.toLocaleString('en-US')}
                      </Text>
                    </Table.Th>
                  </Table.Tr>
                </Table.Tfoot>
              </Table>
            </Table.ScrollContainer>
          </Card>
        </Grid.Col>

        <Grid.Col span={12}>
          <Card padding="lg" radius="md">
            <Title order={5} mb={4}>
              Scrollable with Sticky Header
            </Title>
            <Text size="xs" c="dimmed" mb="md">
              Fixed-height container paired with Mantine <code>stickyHeader</code> for dense read-only
              logs
            </Text>

            <Table.ScrollContainer minWidth={560} maxHeight={260}>
              <Table stickyHeader highlightOnHover verticalSpacing="xs">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Event ID</Table.Th>
                    <Table.Th>Service</Table.Th>
                    <Table.Th>Region</Table.Th>
                    <Table.Th ta="right">Latency</Table.Th>
                    <Table.Th>Status</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {STICKY_LOG_ROWS.map((entry) => (
                    <Table.Tr key={entry.id}>
                      <Table.Td ff="monospace">{entry.id}</Table.Td>
                      <Table.Td fw={500}>{entry.service}</Table.Td>
                      <Table.Td>{entry.region}</Table.Td>
                      <Table.Td ta="right" ff="monospace">
                        {entry.latency}
                      </Table.Td>
                      <Table.Td>
                        <Badge
                          size="xs"
                          variant="light"
                          color={entry.status === 'Healthy' ? 'teal' : 'orange'}
                        >
                          {entry.status}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
