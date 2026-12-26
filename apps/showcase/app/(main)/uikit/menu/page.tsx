'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Anchor,
  Breadcrumbs,
  Button,
  Card,
  Grid,
  Group,
  Kbd,
  Menu,
  NavLink,
  Stack,
  Stepper,
  Text,
  Title,
} from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { CreditCard, Home, Search, Settings, ShieldCheck, Trash2, User } from 'lucide-react';

export default function MenuDemoPage() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Menus, Breadcrumbs, Stepper &amp; Spotlight</Title>
        <Text size="sm" c="dimmed">
          Navigation primitives powered by Mantine v10 and @mantine/spotlight
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Title order={5} mb="sm">
          Breadcrumbs
        </Title>
        <Breadcrumbs>
          <Anchor component={Link} href="/">
            <Group gap={4}>
              <Home size={14} />
              <span>Home</span>
            </Group>
          </Anchor>
          <Anchor component={Link} href="/uikit/menu">
            UI Components
          </Anchor>
          <Text size="sm">Menu</Text>
        </Breadcrumbs>
      </Card>

      <Card padding="lg" radius="md">
        <Group justify="space-between" mb="md" wrap="wrap">
          <Title order={5}>Stepper Workflow</Title>
          <Group gap="xs">
            <Button size="xs" variant="light" component={Link} href="/uikit/menu/seat">
              Seat Route
            </Button>
            <Button size="xs" variant="light" component={Link} href="/uikit/menu/payment">
              Payment Route
            </Button>
            <Button size="xs" variant="light" component={Link} href="/uikit/menu/confirmation">
              Confirmation Route
            </Button>
          </Group>
        </Group>

        <Stepper active={activeStep} onStepClick={setActiveStep}>
          <Stepper.Step label="Personal" description="Account details">
            <Text size="sm" mt="md">
              Step 1: Enter traveler profile and contact details.
            </Text>
          </Stepper.Step>
          <Stepper.Step label="Seat" description="Pick cabin seat">
            <Text size="sm" mt="md">
              Step 2: Choose preferred seat class and placement.
            </Text>
          </Stepper.Step>
          <Stepper.Step label="Payment" description="Billing details">
            <Text size="sm" mt="md">
              Step 3: Review invoice and authorize payment.
            </Text>
          </Stepper.Step>
          <Stepper.Completed>
            <Text size="sm" mt="md" c="teal" fw={600}>
              Booking confirmed! All steps completed.
            </Text>
          </Stepper.Completed>
        </Stepper>

        <Group justify="flex-end" mt="md">
          <Button variant="default" size="xs" onClick={() => setActiveStep((s) => Math.max(0, s - 1))}>
            Back
          </Button>
          <Button size="xs" onClick={() => setActiveStep((s) => Math.min(3, s + 1))}>
            Next Step
          </Button>
        </Group>
      </Card>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Dropdown Menu &amp; Command Spotlight
            </Title>
            <Group>
              <Menu shadow="md" width={200}>
                <Menu.Target>
                  <Button>Open Action Menu</Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>Account</Menu.Label>
                  <Menu.Item leftSection={<User size={14} />}>Profile</Menu.Item>
                  <Menu.Item leftSection={<CreditCard size={14} />}>Billing</Menu.Item>
                  <Menu.Item leftSection={<Settings size={14} />}>Preferences</Menu.Item>
                  <Menu.Divider />
                  <Menu.Item color="red" leftSection={<Trash2 size={14} />}>
                    Delete Account
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>

              <Button
                variant="light"
                leftSection={<Search size={15} />}
                rightSection={<Kbd size="xs">Ctrl+K</Kbd>}
                onClick={() => spotlight.open()}
              >
                Open Spotlight
              </Button>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Nested NavLink Menu
            </Title>
            <NavLink label="Security" leftSection={<ShieldCheck size={16} />} defaultOpened>
              <NavLink label="Sessions" component={Link} href="/uikit/menu" />
              <NavLink label="Access Control" component={Link} href="/auth/access" />
            </NavLink>
            <NavLink label="Billing & Invoices" leftSection={<CreditCard size={16} />} component={Link} href="/uikit/menu/payment" />
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
