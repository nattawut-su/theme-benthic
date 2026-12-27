'use client';

import React from 'react';
import Link from 'next/link';
import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Container,
  Group,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { useLayout } from '@nattawut-su/theme-benthic';
import { Layers, Palette, Search, Settings, Shield, Sparkles, Waves } from 'lucide-react';

export default function LandingPage() {
  const { openConfigSidebar } = useLayout();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <Container size="lg" py="md">
          <Group justify="space-between">
            <Group gap="xs">
              <ThemeIcon size="lg" radius="md" variant="filled">
                <Waves size={18} />
              </ThemeIcon>
              <Text fw={700} size="lg">
                BENTHIC
              </Text>
            </Group>
            <Group gap="sm">
              <Button component={Link} href="/" variant="subtle" size="sm">
                Dashboard
              </Button>
              <Button component={Link} href="/documentation" variant="subtle" size="sm">
                Docs
              </Button>
              <Button component={Link} href="/auth/login" size="sm">
                Sign In
              </Button>
              <ActionIcon variant="default" size="lg" onClick={openConfigSidebar} aria-label="Theme configurator">
                <Settings size={16} />
              </ActionIcon>
            </Group>
          </Group>
        </Container>
      </header>

      <Container size="lg" py={64}>
        <Stack align="center" ta="center" gap="md" maw={720} mx="auto">
          <Badge size="lg" variant="light">
            Powered by Mantine v10 Alpha (`10.0.0-alpha.1`)
          </Badge>
          <Title order={1} fz={{ base: 34, md: 48 }}>
            Deep-Sea Clarity for Modern Next.js Applications
          </Title>
          <Text size="lg" c="dimmed">
            @nattawut-su/theme-benthic delivers a native Mantine v10 AppShell, 3 sidebar modes, OKLCH presets,
            Spotlight search, Charts, and Tailwind CSS v4 Cascade Layers — ready in minutes.
          </Text>
          <Group mt="md">
            <Button component={Link} href="/" size="md">
              Launch Showcase
            </Button>
            <Button component={Link} href="/uikit/charts" size="md" variant="outline">
              Explore Mantine v10 Charts
            </Button>
          </Group>
        </Stack>

        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md" mt={64}>
          {[
            { icon: <Layers size={18} />, title: 'AppShell 3 Modes', desc: 'Static, Overlay, and Mini Rail with flyout submenus.' },
            { icon: <Palette size={18} />, title: '6 OKLCH Presets', desc: 'Custom Benthic signature palette + Mantine v10 OKLCH.' },
            { icon: <Search size={18} />, title: 'Built-in Spotlight', desc: 'Ctrl+K route and theme command palette out of the box.' },
            { icon: <Shield size={18} />, title: 'Hybrid CSS Layers', desc: 'Cleanly combines Mantine styles with Tailwind CSS v4.' },
          ].map((item) => (
            <Card key={item.title} padding="lg" radius="md">
              <ThemeIcon size={40} variant="light" radius="md">
                {item.icon}
              </ThemeIcon>
              <Title order={5} mt="md">
                {item.title}
              </Title>
              <Text size="sm" c="dimmed" mt={4}>
                {item.desc}
              </Text>
            </Card>
          ))}
        </SimpleGrid>

        <Card padding="xl" radius="md" mt={48}>
          <Group justify="space-between" wrap="wrap" gap="md">
            <Group gap="sm">
              <ThemeIcon size="xl" variant="light" color="teal">
                <Sparkles size={20} />
              </ThemeIcon>
              <div>
                <Title order={4}>Try the Live Theme Configurator</Title>
                <Text size="sm" c="dimmed">
                  Toggle Brand/Surface topbar, Light/Dark/Auto scheme, scale, radius, and presets in real time.
                </Text>
              </div>
            </Group>
            <Button onClick={openConfigSidebar}>Open Configurator</Button>
          </Group>
        </Card>
      </Container>
    </div>
  );
}
