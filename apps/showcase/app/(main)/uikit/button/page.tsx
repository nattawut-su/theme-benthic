'use client';

import React, { useState } from 'react';
import {
  ActionIcon,
  Button,
  Card,
  Grid,
  Group,
  Stack,
  Text,
  Title,
} from '@nack/theme-benthic';
import { Bell, Bookmark, Check, Download, Heart, Mail, Plus, Search, Trash2, Upload } from 'lucide-react';

export default function ButtonDemoPage() {
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);

  const triggerLoading = (idx: number) => {
    setLoadingIdx(idx);
    setTimeout(() => setLoadingIdx(null), 1500);
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Buttons &amp; Actions</Title>
        <Text size="sm" c="dimmed">
          Mantine v10 autoContrast buttons, variants, icon buttons, groups, and loading states
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Variants
              </Title>
              <Group>
                <Button variant="filled">Filled</Button>
                <Button variant="light">Light</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="subtle">Subtle</Button>
                <Button variant="default">Default</Button>
                <Button variant="transparent">Transparent</Button>
                <Button disabled>Disabled</Button>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Semantic Colors (Auto Contrast)
              </Title>
              <Group>
                <Button color="benthic">Benthic</Button>
                <Button color="teal">Teal</Button>
                <Button color="indigo">Indigo</Button>
                <Button color="green">Success</Button>
                <Button color="orange">Warning</Button>
                <Button color="red">Danger</Button>
                <Button color="pink">Coral</Button>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Gradient &amp; Pill Buttons
              </Title>
              <Group>
                <Button variant="gradient" gradient={{ from: 'benthic', to: 'teal', deg: 120 }}>
                  Ocean Gradient
                </Button>
                <Button variant="gradient" gradient={{ from: 'indigo', to: 'pink', deg: 90 }} radius="xl">
                  Abyss Pill
                </Button>
                <Button radius="xl" variant="light">
                  Rounded Light
                </Button>
                <Button radius="xl" variant="outline">
                  Rounded Outline
                </Button>
              </Group>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Icons &amp; Loading
              </Title>
              <Group>
                <Button leftSection={<Download size={16} />}>Download</Button>
                <Button rightSection={<Upload size={16} />} variant="light">
                  Upload
                </Button>
                <Button
                  leftSection={<Search size={16} />}
                  loading={loadingIdx === 1}
                  onClick={() => triggerLoading(1)}
                >
                  Click to Load
                </Button>
                <Button
                  variant="outline"
                  loading={loadingIdx === 2}
                  loaderProps={{ type: 'dots' }}
                  onClick={() => triggerLoading(2)}
                >
                  Dots Loader
                </Button>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                ActionIcon &amp; Sizes
              </Title>
              <Group>
                <ActionIcon size="lg" variant="filled" aria-label="Check">
                  <Check size={18} />
                </ActionIcon>
                <ActionIcon size="lg" variant="light" color="teal" aria-label="Bookmark">
                  <Bookmark size={18} />
                </ActionIcon>
                <ActionIcon size="lg" variant="outline" color="indigo" aria-label="Mail">
                  <Mail size={18} />
                </ActionIcon>
                <ActionIcon size="lg" variant="subtle" color="orange" aria-label="Bell">
                  <Bell size={18} />
                </ActionIcon>
                <ActionIcon size="lg" variant="filled" color="pink" radius="xl" aria-label="Heart">
                  <Heart size={18} />
                </ActionIcon>
                <ActionIcon size="lg" variant="light" color="red" radius="xl" aria-label="Delete">
                  <Trash2 size={18} />
                </ActionIcon>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Button Group
              </Title>
              <Group>
                <Button.Group>
                  <Button variant="default" leftSection={<Plus size={14} />}>
                    Create
                  </Button>
                  <Button variant="default" leftSection={<Check size={14} />}>
                    Save
                  </Button>
                  <Button variant="default" color="red" leftSection={<Trash2 size={14} />}>
                    Delete
                  </Button>
                </Button.Group>
              </Group>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
