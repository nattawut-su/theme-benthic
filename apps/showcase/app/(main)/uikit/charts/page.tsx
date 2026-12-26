'use client';

import React from 'react';
import { Card, Grid, Group, Stack, Text, Title } from '@nack/theme-benthic';
import {
  AreaChart,
  BarChart,
  DonutChart,
  LineChart,
  PieChart,
  RadarChart,
  Sparkline,
} from '@nack/theme-benthic/charts';

const monthlyData = [
  { month: 'Jan', Smartphones: 1200, Laptops: 900, Tablets: 200 },
  { month: 'Feb', Smartphones: 1900, Laptops: 1200, Tablets: 400 },
  { month: 'Mar', Smartphones: 1400, Laptops: 1000, Tablets: 320 },
  { month: 'Apr', Smartphones: 1700, Laptops: 1350, Tablets: 450 },
  { month: 'May', Smartphones: 1500, Laptops: 1400, Tablets: 520 },
  { month: 'Jun', Smartphones: 2100, Laptops: 1650, Tablets: 610 },
];

const pieData = [
  { name: 'Benthic Core', value: 420, color: 'benthic.6' },
  { name: 'Teal Reef', value: 280, color: 'teal.6' },
  { name: 'Indigo Abyss', value: 210, color: 'indigo.6' },
  { name: 'Coral Rose', value: 140, color: 'pink.6' },
];

const radarData = [
  { metric: 'Performance', benthic: 95, legacy: 72 },
  { metric: 'A11y', benthic: 96, legacy: 80 },
  { metric: 'DX', benthic: 94, legacy: 76 },
  { metric: 'Theming', benthic: 98, legacy: 68 },
  { metric: 'Charts', benthic: 92, legacy: 65 },
  { metric: 'SSR', benthic: 95, legacy: 78 },
];

export default function ChartsDemoPage() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Charts (`@mantine/charts` v10)</Title>
        <Text size="sm" c="dimmed">
          Native Recharts 3 visualizations powered by @mantine/charts with automatic OKLCH theme &amp; dark mode
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Line Chart
            </Title>
            <LineChart
              h={280}
              data={monthlyData}
              dataKey="month"
              series={[
                { name: 'Smartphones', color: 'benthic.6' },
                { name: 'Laptops', color: 'teal.6' },
                { name: 'Tablets', color: 'indigo.6' },
              ]}
              curveType="monotone"
              withLegend
            />
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Bar Chart
            </Title>
            <BarChart
              h={280}
              data={monthlyData}
              dataKey="month"
              series={[
                { name: 'Smartphones', color: 'benthic.6' },
                { name: 'Laptops', color: 'teal.6' },
                { name: 'Tablets', color: 'orange.6' },
              ]}
              withLegend
            />
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Area Chart (Stacked)
            </Title>
            <AreaChart
              h={280}
              data={monthlyData}
              dataKey="month"
              type="stacked"
              series={[
                { name: 'Smartphones', color: 'benthic.6' },
                { name: 'Laptops', color: 'teal.6' },
                { name: 'Tablets', color: 'pink.6' },
              ]}
              curveType="monotone"
              withLegend
            />
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, lg: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Radar Chart
            </Title>
            <RadarChart
              h={280}
              data={radarData}
              dataKey="metric"
              withPolarGrid
              withPolarAngleAxis
              withLegend
              series={[
                { name: 'benthic', label: 'Benthic v10', color: 'benthic.6', opacity: 0.3 },
                { name: 'legacy', label: 'Legacy', color: 'orange.6', opacity: 0.2 },
              ]}
            />
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Pie Chart
            </Title>
            <Group justify="center">
              <PieChart data={pieData} withLabels withTooltip size={200} />
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Donut Chart
            </Title>
            <Group justify="center">
              <DonutChart data={pieData} withLabels withTooltip size={200} thickness={28} />
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Sparklines
            </Title>
            <Stack gap="md">
              <div>
                <Text size="xs" c="dimmed" mb={4}>
                  Uptime Trend
                </Text>
                <Sparkline h={56} data={[10, 20, 40, 25, 45, 38, 60, 75]} color="teal" fillOpacity={0.25} />
              </div>
              <div>
                <Text size="xs" c="dimmed" mb={4}>
                  Latency (ms)
                </Text>
                <Sparkline h={56} data={[42, 38, 35, 48, 30, 28, 25, 22]} color="benthic" fillOpacity={0.25} />
              </div>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
