'use client';

import React, { useState } from 'react';
import {
  Button,
  Card,
  Drawer,
  Grid,
  Group,
  HoverCard,
  Modal,
  Popover,
  Stack,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';

export default function OverlayDemoPage() {
  const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);
  const [drawerSide, setDrawerSide] = useState<'left' | 'right' | 'top' | 'bottom' | null>(null);

  const openConfirmDelete = () =>
    modals.openConfirmModal({
      title: 'Delete deployment environment?',
      centered: true,
      children: (
        <Text size="sm">
          This action will permanently remove the staging environment and its cached artifacts. Are you sure you
          want to continue?
        </Text>
      ),
      labels: { confirm: 'Delete environment', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onCancel: () =>
        notifications.show({
          title: 'Cancelled',
          message: 'No changes were made.',
          color: 'gray',
        }),
      onConfirm: () =>
        notifications.show({
          title: 'Deleted',
          message: 'Staging environment removed.',
          color: 'red',
        }),
    });

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Overlays &amp; Modals</Title>
        <Text size="sm" c="dimmed">
          Modal, @mantine/modals confirm dialogs, Drawer positions, Popover, HoverCard, and Tooltip
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Modal &amp; Confirm Dialog (`@mantine/modals`)
              </Title>
              <Group>
                <Button onClick={openModal}>Open Modal</Button>
                <Button color="red" variant="light" onClick={openConfirmDelete}>
                  Confirm Delete Modal
                </Button>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Drawer Positions
              </Title>
              <Group>
                <Button variant="default" onClick={() => setDrawerSide('left')}>
                  Left
                </Button>
                <Button variant="default" onClick={() => setDrawerSide('right')}>
                  Right
                </Button>
                <Button variant="default" onClick={() => setDrawerSide('top')}>
                  Top
                </Button>
                <Button variant="default" onClick={() => setDrawerSide('bottom')}>
                  Bottom
                </Button>
              </Group>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Popover &amp; HoverCard
              </Title>
              <Group>
                <Popover width={280} trapFocus position="bottom" withArrow shadow="md">
                  <Popover.Target>
                    <Button variant="light">Open Popover</Button>
                  </Popover.Target>
                  <Popover.Dropdown>
                    <Stack gap="xs">
                      <Text size="sm" fw={600}>
                        Quick Filter
                      </Text>
                      <TextInput size="xs" label="Tag" placeholder="v10-alpha" />
                      <TextInput size="xs" label="Owner" placeholder="nack" />
                    </Stack>
                  </Popover.Dropdown>
                </Popover>

                <HoverCard width={260} shadow="md" withArrow>
                  <HoverCard.Target>
                    <Button variant="outline">Hover Me</Button>
                  </HoverCard.Target>
                  <HoverCard.Dropdown>
                    <Text size="sm" fw={600}>
                      @nattawut-su/theme-benthic
                    </Text>
                    <Text size="xs" c="dimmed" mt={4}>
                      Mantine v10 alpha theme library with built-in ModalsProvider, Notifications, and Spotlight.
                    </Text>
                  </HoverCard.Dropdown>
                </HoverCard>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Tooltips
              </Title>
              <Group>
                <Tooltip label="Top tooltip" position="top" withArrow>
                  <Button variant="default">Top</Button>
                </Tooltip>
                <Tooltip label="Right tooltip" position="right" withArrow>
                  <Button variant="default">Right</Button>
                </Tooltip>
                <Tooltip label="Bottom tooltip" position="bottom" withArrow>
                  <Button variant="default">Bottom</Button>
                </Tooltip>
                <Tooltip label="Left tooltip" position="left" withArrow>
                  <Button variant="default">Left</Button>
                </Tooltip>
              </Group>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>

      <Modal opened={modalOpened} onClose={closeModal} title="Benthic Dialog" centered>
        <Stack gap="md">
          <Text size="sm">
            Mantine v10 Modal handles focus trapping, Escape dismissal, scroll locking, and portal layering
            automatically.
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={closeModal}>
              Close
            </Button>
            <Button onClick={closeModal}>Confirm</Button>
          </Group>
        </Stack>
      </Modal>

      <Drawer
        opened={drawerSide !== null}
        onClose={() => setDrawerSide(null)}
        position={drawerSide ?? 'right'}
        title={`Drawer (${drawerSide ?? 'right'})`}
      >
        <Text size="sm">
          Slide-over panel positioned at the <strong>{drawerSide}</strong> edge of the viewport.
        </Text>
      </Drawer>
    </Stack>
  );
}
