'use client';

import React from 'react';
import { Badge, Card, Grid, Group, Stack, Text, Timeline, Title } from '@nack/theme-benthic';
import { CheckCircle2, Package, ShoppingCart, Truck } from 'lucide-react';

const events = [
  {
    status: 'Ordered',
    date: '15/10/2026 10:30',
    icon: <ShoppingCart size={14} />,
    color: 'benthic',
    description: 'Order #BN-4092 received and payment verified.',
  },
  {
    status: 'Processing',
    date: '15/10/2026 14:00',
    icon: <Package size={14} />,
    color: 'indigo',
    description: 'Items packed at Bangkok logistics center.',
  },
  {
    status: 'Shipped',
    date: '16/10/2026 09:15',
    icon: <Truck size={14} />,
    color: 'orange',
    description: 'Carrier picked up parcel with express air tracking.',
  },
  {
    status: 'Delivered',
    date: '17/10/2026 11:45',
    icon: <CheckCircle2 size={14} />,
    color: 'teal',
    description: 'Signed and delivered to recipient.',
  },
];

export default function TimelinePage() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Timeline</Title>
        <Text size="sm" c="dimmed">
          Native Mantine v10 Timeline component with custom bullet icons and status badges
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="lg">
              Order Lifecycle
            </Title>
            <Timeline active={2} bulletSize={28} lineWidth={2}>
              {events.map((event) => (
                <Timeline.Item key={event.status} bullet={event.icon} title={event.status} color={event.color}>
                  <Text c="dimmed" size="sm">
                    {event.description}
                  </Text>
                  <Text size="xs" c="dimmed" mt={4}>
                    {event.date}
                  </Text>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="lg">
              Release Milestones
            </Title>
            <Timeline active={3} bulletSize={24} lineWidth={2} align="right">
              <Timeline.Item title="Monorepo Scaffold">
                <Group justify="flex-end" gap="xs" mt={4}>
                  <Badge size="xs" variant="light">
                    v0.1
                  </Badge>
                  <Text size="xs" c="dimmed">
                    pnpm workspace + Next.js 16
                  </Text>
                </Group>
              </Timeline.Item>
              <Timeline.Item title="Mantine v10 Alpha Core">
                <Text size="xs" c="dimmed" mt={4}>
                  AppShell 3 modes + OKLCH presets + Spotlight
                </Text>
              </Timeline.Item>
              <Timeline.Item title="Tailwind CSS v4 Bridge">
                <Text size="xs" c="dimmed" mt={4}>
                  Split styles.css + tailwind.css layer exports
                </Text>
              </Timeline.Item>
              <Timeline.Item title="Full Showcase & Vitest">
                <Text size="xs" c="dimmed" mt={4}>
                  All routes verified and production-ready
                </Text>
              </Timeline.Item>
            </Timeline>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
