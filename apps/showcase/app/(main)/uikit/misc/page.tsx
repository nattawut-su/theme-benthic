'use client';

import React from 'react';
import {
  Avatar,
  Badge,
  Card,
  Code,
  Grid,
  Group,
  Highlight,
  Indicator,
  Kbd,
  Loader,
  Mark,
  Progress,
  RingProgress,
  Skeleton,
  Stack,
  Text,
  Title,
} from '@mantine/core';

export default function MiscDemoPage() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Miscellaneous Components</Title>
        <Text size="sm" c="dimmed">
          Badges, Indicators, Avatars, Progress, RingProgress, Skeleton, Loaders, Kbd, and Typography helpers
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Badges &amp; Indicators
              </Title>
              <Group mb="md">
                <Badge>Filled</Badge>
                <Badge variant="light" color="teal">
                  Light
                </Badge>
                <Badge variant="outline" color="indigo">
                  Outline
                </Badge>
                <Badge variant="dot" color="green">
                  Online
                </Badge>
                <Badge variant="gradient" gradient={{ from: 'benthic', to: 'teal' }}>
                  Gradient
                </Badge>
              </Group>

              <Group gap="lg">
                <Indicator label="9+" size={18} color="red">
                  <Avatar radius="md" color="benthic">
                    BN
                  </Avatar>
                </Indicator>
                <Indicator processing color="teal" size={12}>
                  <Avatar radius="xl" color="indigo">
                    OP
                  </Avatar>
                </Indicator>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Avatar Group
              </Title>
              <Avatar.Group>
                <Avatar src="/demo/images/avatar/amyelsner.png" />
                <Avatar src="/demo/images/avatar/asiyajavayant.png" />
                <Avatar src="/demo/images/avatar/onyamalimba.png" />
                <Avatar src="/demo/images/avatar/ionibowcher.png" />
                <Avatar>+5</Avatar>
              </Avatar.Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Skeleton &amp; Loaders
              </Title>
              <Stack gap="sm" mb="md">
                <Skeleton height={40} circle />
                <Skeleton height={10} radius="xl" />
                <Skeleton height={10} width="70%" radius="xl" />
              </Stack>
              <Group gap="lg">
                <Loader type="oval" size="sm" />
                <Loader type="bars" size="sm" color="teal" />
                <Loader type="dots" size="sm" color="indigo" />
              </Group>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Progress &amp; RingProgress
              </Title>
              <Stack gap="sm" mb="md">
                <Progress value={72} animated />
                <Progress.Root size="lg">
                  <Progress.Section value={35} color="benthic">
                    <Progress.Label>Core</Progress.Label>
                  </Progress.Section>
                  <Progress.Section value={28} color="teal">
                    <Progress.Label>Charts</Progress.Label>
                  </Progress.Section>
                  <Progress.Section value={20} color="indigo">
                    <Progress.Label>Shell</Progress.Label>
                  </Progress.Section>
                </Progress.Root>
              </Stack>

              <Group>
                <RingProgress
                  size={110}
                  thickness={10}
                  roundCaps
                  sections={[
                    { value: 45, color: 'benthic' },
                    { value: 30, color: 'teal' },
                  ]}
                  label={
                    <Text ta="center" fw={700} size="sm">
                      75%
                    </Text>
                  }
                />
                <div>
                  <Text fw={600} size="sm">
                    Workspace Completion
                  </Text>
                  <Text size="xs" c="dimmed">
                    45% Core + 30% Integrations
                  </Text>
                </div>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Kbd, Code, Highlight &amp; Mark
              </Title>
              <Stack gap="sm">
                <Group gap={6}>
                  <Text size="sm">Press</Text>
                  <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
                  <Text size="sm">to open Spotlight</Text>
                </Group>
                <Code>@nattawut-su/theme-benthic/styles.css</Code>
                <Highlight highlight={['Mantine v10', 'OKLCH']}>
                  Benthic combines Mantine v10 components with OKLCH design tokens.
                </Highlight>
                <Text size="sm">
                  Use <Mark color="teal">Mark</Mark> to draw attention to inline values.
                </Text>
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
