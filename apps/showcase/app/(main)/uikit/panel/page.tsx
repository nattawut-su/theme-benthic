'use client';

import React from 'react';
import {
  Accordion,
  Button,
  Card,
  Collapse,
  Divider,
  Fieldset,
  Grid,
  Group,
  Paper,
  ScrollArea,
  Stack,
  Tabs,
  Text,
  Title,
} from '@nack/theme-benthic';
import { useDisclosure } from '@nack/theme-benthic/hooks';
import { Layers, LayoutGrid, Settings } from 'lucide-react';

export default function PanelDemoPage() {
  const [opened, { toggle }] = useDisclosure(true);

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Panels &amp; Containers</Title>
        <Text size="sm" c="dimmed">
          Accordion, Tabs, Card, Paper, Fieldset, Divider, Collapse, and ScrollArea
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Accordion
              </Title>
              <Accordion variant="separated" defaultValue="benthic">
                <Accordion.Item value="benthic">
                  <Accordion.Control>What is @nack/theme-benthic?</Accordion.Control>
                  <Accordion.Panel>
                    A packable Next.js 16 theme package built natively on Mantine v10 alpha with AppShell, OKLCH
                    presets, and Tailwind CSS v4 layer support.
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item value="layers">
                  <Accordion.Control>How does Tailwind CSS v4 hybrid layering work?</Accordion.Control>
                  <Accordion.Panel>
                    Mantine styles load inside @layer mantine after Tailwind Preflight (@layer base) and before
                    Tailwind utilities (@layer utilities), preventing specificity conflicts.
                  </Accordion.Panel>
                </Accordion.Item>
                <Accordion.Item value="sidebar">
                  <Accordion.Control>What sidebar modes are supported?</Accordion.Control>
                  <Accordion.Panel>
                    Static collapsible desktop sidebar, Overlay slide-over Drawer, and Mini Rail icon navigation
                    with hover tooltips and flyout submenus.
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion>
            </Card>

            <Card padding="lg" radius="md">
              <Group justify="space-between" mb="sm">
                <Title order={5}>Collapse Panel</Title>
                <Button size="xs" variant="light" onClick={toggle}>
                  {opened ? 'Hide' : 'Show'}
                </Button>
              </Group>
              <Collapse expanded={opened}>
                <Paper p="md" radius="sm" withBorder>
                  <Text size="sm">
                    Mantine Collapse smoothly animates height transitions for expandable cards, filters, and
                    detail drawers without layout jank.
                  </Text>
                </Paper>
              </Collapse>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Tabs
              </Title>
              <Tabs defaultValue="overview">
                <Tabs.List>
                  <Tabs.Tab value="overview" leftSection={<LayoutGrid size={14} />}>
                    Overview
                  </Tabs.Tab>
                  <Tabs.Tab value="tokens" leftSection={<Layers size={14} />}>
                    OKLCH Tokens
                  </Tabs.Tab>
                  <Tabs.Tab value="settings" leftSection={<Settings size={14} />}>
                    Settings
                  </Tabs.Tab>
                </Tabs.List>

                <Tabs.Panel value="overview" pt="md">
                  <Text size="sm">
                    Mantine v10 Tabs provide full keyboard navigation (Arrow keys, Home, End) and built-in ARIA
                    attributes out of the box.
                  </Text>
                </Tabs.Panel>
                <Tabs.Panel value="tokens" pt="md">
                  <Text size="sm">
                    OKLCH palettes preserve perceptual brightness across light and dark modes with automatic
                    contrast adjustment (`autoContrast: true`).
                  </Text>
                </Tabs.Panel>
                <Tabs.Panel value="settings" pt="md">
                  <Text size="sm">
                    All runtime configurator choices persist automatically in localStorage via BenthicProvider.
                  </Text>
                </Tabs.Panel>
              </Tabs>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Fieldset, Divider &amp; ScrollArea
              </Title>
              <Fieldset legend="System Notes">
                <ScrollArea h={120} type="always" offsetScrollbars>
                  <Text size="sm">
                    The benthic zone is the ecological region at the lowest level of a body of water such as an
                    ocean, lake, or stream, including the sediment surface and some sub-surface layers.
                  </Text>
                  <Divider my="sm" label="Deep Sea Layer" labelPosition="center" />
                  <Text size="sm" c="dimmed">
                    Inspired by the stability and depth of the benthic floor, this theme provides a calm, high-contrast
                    foundation for enterprise Next.js applications.
                  </Text>
                </ScrollArea>
              </Fieldset>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
