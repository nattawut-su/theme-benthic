'use client';

import React from 'react';
import {
  Alert,
  Button,
  Card,
  Grid,
  Group,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export default function MessageDemoPage() {
  const triggerAsyncNotification = () => {
    const id = notifications.show({
      loading: true,
      title: 'Deploying release...',
      message: 'Building @nattawut-su/theme-benthic artifacts',
      autoClose: false,
      withCloseButton: false,
    });

    setTimeout(() => {
      notifications.update({
        id,
        color: 'teal',
        title: 'Deployment complete',
        message: 'Release v0.1.0 is now live.',
        icon: <CheckCircle2 size={16} />,
        loading: false,
        autoClose: 3000,
      });
    }, 1500);
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Messages &amp; Notifications</Title>
        <Text size="sm" c="dimmed">
          Mantine v10 Alert banners and @mantine/notifications toast queue
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Toast Notifications (`@mantine/notifications`)
            </Title>
            <Group>
              <Button
                color="teal"
                onClick={() =>
                  notifications.show({
                    title: 'Success',
                    message: 'Changes saved to workspace.',
                    color: 'teal',
                  })
                }
              >
                Success
              </Button>
              <Button
                color="benthic"
                onClick={() =>
                  notifications.show({
                    title: 'Information',
                    message: 'Mantine v10 alpha OKLCH tokens active.',
                    color: 'benthic',
                  })
                }
              >
                Info
              </Button>
              <Button
                color="orange"
                onClick={() =>
                  notifications.show({
                    title: 'Warning',
                    message: 'API rate limit approaching 85%.',
                    color: 'orange',
                  })
                }
              >
                Warning
              </Button>
              <Button
                color="red"
                onClick={() =>
                  notifications.show({
                    title: 'Error',
                    message: 'Failed to connect to remote endpoint.',
                    color: 'red',
                  })
                }
              >
                Error
              </Button>
              <Button variant="outline" onClick={triggerAsyncNotification}>
                Loading → Success
              </Button>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Inline Alerts
            </Title>
            <Stack gap="sm">
              <Alert variant="light" color="benthic" title="System Update" icon={<Info size={16} />}>
                Benthic v0.1.0 uses Mantine v10 alpha with CSS Cascade Layers.
              </Alert>
              <Alert variant="light" color="teal" title="Build Verified" icon={<CheckCircle2 size={16} />}>
                All theme tests and TypeScript checks passed.
              </Alert>
              <Alert variant="light" color="orange" title="Pre-release Notice" icon={<AlertTriangle size={16} />}>
                Mantine v10 is currently in alpha (`10.0.0-alpha.1`).
              </Alert>
              <Alert variant="light" color="red" title="Action Required" icon={<AlertCircle size={16} />}>
                Please verify your environment variables before deployment.
              </Alert>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
