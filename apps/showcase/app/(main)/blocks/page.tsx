'use client';

import React from 'react';
import {
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { Check, Cpu, Globe, Lock, Shield, Sparkles, Zap } from 'lucide-react';
import BlockViewer from '@/demo/components/BlockViewer';

const heroCode = `<Card padding="xl" radius="md">
  <Badge variant="light" mb="sm">Mantine v10 Alpha</Badge>
  <Title order={2}>Build deep, resilient interfaces</Title>
  <Text c="dimmed" mt="xs">Hybrid Mantine v10 + Tailwind CSS v4 architecture.</Text>
  <Group mt="lg">
    <Button>Get Started</Button>
    <Button variant="outline">Live Demo</Button>
  </Group>
</Card>`;

const featureCode = `<SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
  {features.map((f) => (
    <Card key={f.title} padding="lg">
      <ThemeIcon size="lg" variant="light">{f.icon}</ThemeIcon>
      <Title order={5} mt="md">{f.title}</Title>
      <Text size="sm" c="dimmed" mt="xs">{f.desc}</Text>
    </Card>
  ))}
</SimpleGrid>`;

const pricingCode = `<SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
  {plans.map((plan) => (
    <Card key={plan.name} padding="xl">
      <Title order={4}>{plan.name}</Title>
      <Text size="xl" fw={700}>{plan.price}</Text>
      <Button fullWidth mt="lg">Choose Plan</Button>
    </Card>
  ))}
</SimpleGrid>`;

const features = [
  { icon: <Zap size={18} />, title: 'Built for Speed', desc: 'Optimized package imports and dual ESM/CJS bundles.' },
  { icon: <Shield size={18} />, title: 'Strict TypeScript', desc: 'Full .d.ts declarations across all subpaths.' },
  { icon: <Sparkles size={18} />, title: 'OKLCH Presets', desc: 'Perceptually uniform colors with autoContrast.' },
  { icon: <Globe size={18} />, title: 'RSC Compatible', desc: 'Dedicated /server entrypoint for Next.js App Router.' },
  { icon: <Lock size={18} />, title: 'Zero Context Leaks', desc: 'Externalized Mantine packages in tsup.' },
  { icon: <Cpu size={18} />, title: 'CSS Cascade Layers', desc: 'Tailwind v4 utilities never fight Mantine styles.' },
];

const plans = [
  { name: 'Starter', price: '$0', desc: 'For open-source and personal prototypes', items: ['AppShell 3 modes', '6 OKLCH presets', 'Spotlight Cmd+K'] },
  { name: 'Pro', price: '$29', desc: 'For growing engineering teams', featured: true, items: ['Everything in Starter', 'Mantine Charts v10', 'Priority updates'] },
  { name: 'Enterprise', price: '$99', desc: 'For multi-app design systems', items: ['Everything in Pro', 'Custom brand tokens', 'Dedicated support'] },
];

export default function BlocksPage() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>UI Blocks</Title>
        <Text size="sm" c="dimmed">
          Ready-to-copy Mantine v10 + Tailwind v4 page sections
        </Text>
      </div>

      <BlockViewer header="Hero Section" code={heroCode} free new>
        <Grid align="center" gap="xl">
          <Grid.Col span={{ base: 12, md: 7 }}>
            <Badge variant="light" mb="sm">
              Mantine v10 Alpha + Tailwind v4
            </Badge>
            <Title order={2}>Create the screens your engineering team deserves</Title>
            <Text c="dimmed" mt="sm" mb="lg">
              @nattawut-su/theme-benthic unites Mantine v10 components, AppShell navigation, OKLCH theming, and
              Tailwind CSS v4 utilities in a single cohesive package.
            </Text>
            <Group>
              <Button size="md">Learn More</Button>
              <Button size="md" variant="outline">
                Live Demo
              </Button>
            </Group>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 5 }}>
            <img
              src="/demo/images/blocks/hero/hero-1.png"
              alt="Hero preview"
              className="w-full rounded-lg object-cover shadow-md"
            />
          </Grid.Col>
        </Grid>
      </BlockViewer>

      <BlockViewer header="Feature Grid" code={featureCode} free>
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          {features.map((feature) => (
            <Card key={feature.title} padding="lg" radius="md">
              <ThemeIcon size={42} variant="light" radius="md">
                {feature.icon}
              </ThemeIcon>
              <Title order={5} mt="md">
                {feature.title}
              </Title>
              <Text size="sm" c="dimmed" mt={4}>
                {feature.desc}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
      </BlockViewer>

      <BlockViewer header="Pricing Plans" code={pricingCode} free>
        <SimpleGrid cols={{ base: 1, md: 3 }} spacing="md">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              padding="xl"
              radius="md"
              style={plan.featured ? { borderColor: 'var(--mantine-primary-color-filled)', borderWidth: 2 } : undefined}
            >
              <Group justify="space-between">
                <Title order={4}>{plan.name}</Title>
                {plan.featured && <Badge variant="filled">Popular</Badge>}
              </Group>
              <Text size="xs" c="dimmed" mt={4}>
                {plan.desc}
              </Text>
              <Group align="baseline" gap={4} my="md">
                <Text size="2rem" fw={700}>
                  {plan.price}
                </Text>
                <Text size="sm" c="dimmed">
                  / month
                </Text>
              </Group>
              <Divider my="sm" />
              <Stack gap="xs" my="md">
                {plan.items.map((item) => (
                  <Group key={item} gap="xs">
                    <Check size={15} />
                    <Text size="sm">{item}</Text>
                  </Group>
                ))}
              </Stack>
              <Button fullWidth variant={plan.featured ? 'filled' : 'light'} mt="sm">
                Select {plan.name}
              </Button>
            </Card>
          ))}
        </SimpleGrid>
      </BlockViewer>
    </Stack>
  );
}
