'use client';

import React, { useState } from 'react';
import {
  Button,
  Card,
  Fieldset,
  Grid,
  Group,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';

export default function FormLayoutPage() {
  const [state, setState] = useState<string | null>('Arizona');

  const handleSubmit = (label: string) => {
    notifications.show({
      title: 'Form Submitted',
      message: `${label} submitted successfully.`,
      color: 'teal',
    });
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Form Layout</Title>
        <Text size="sm" c="dimmed">
          Vertical, grid, horizontal, inline, and fieldset layouts with Mantine v10 form controls
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Vertical
              </Title>
              <Stack gap="sm">
                <TextInput label="Name" placeholder="Jane Doe" />
                <TextInput label="Email" type="email" placeholder="jane@benthic.dev" />
                <TextInput label="Age" type="number" placeholder="28" />
                <Group justify="flex-end" mt="xs">
                  <Button onClick={() => handleSubmit('Vertical Form')}>Submit</Button>
                </Group>
              </Stack>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Vertical Grid
              </Title>
              <Grid gap="sm">
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <TextInput label="Name" placeholder="Alex Rivera" />
                </Grid.Col>
                <Grid.Col span={{ base: 12, sm: 6 }}>
                  <TextInput label="Email" type="email" placeholder="alex@benthic.dev" />
                </Grid.Col>
              </Grid>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Horizontal
              </Title>
              <Stack gap="sm">
                <Grid align="center">
                  <Grid.Col span={{ base: 12, sm: 3 }}>
                    <Text size="sm" fw={500}>
                      Name
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 9 }}>
                    <TextInput placeholder="Enter full name" />
                  </Grid.Col>
                </Grid>
                <Grid align="center">
                  <Grid.Col span={{ base: 12, sm: 3 }}>
                    <Text size="sm" fw={500}>
                      Email
                    </Text>
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 9 }}>
                    <TextInput type="email" placeholder="name@example.com" />
                  </Grid.Col>
                </Grid>
              </Stack>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Inline
              </Title>
              <Group align="flex-end" wrap="wrap">
                <TextInput placeholder="Firstname" style={{ flex: 1, minWidth: 140 }} />
                <TextInput placeholder="Lastname" style={{ flex: 1, minWidth: 140 }} />
                <Button onClick={() => handleSubmit('Inline Form')}>Submit</Button>
              </Group>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Help Text
              </Title>
              <TextInput
                label="Username"
                placeholder="benthic_dev"
                description="Enter your username to reset your password."
              />
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={12}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              Advanced Address Form
            </Title>
            <Fieldset legend="Shipping Information">
              <Grid gap="md">
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <TextInput label="Firstname" placeholder="Nack" />
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <TextInput label="Lastname" placeholder="Ocean" />
                </Grid.Col>
                <Grid.Col span={12}>
                  <Textarea label="Address" placeholder="123 Abyssal Way, Deep Sea Floor" minRows={3} />
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <TextInput label="City" placeholder="Pacific City" />
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 3 }}>
                  <Select
                    label="State"
                    value={state}
                    onChange={setState}
                    data={['Arizona', 'California', 'Florida', 'Ohio', 'Washington']}
                  />
                </Grid.Col>
                <Grid.Col span={{ base: 12, md: 3 }}>
                  <TextInput label="Zip" placeholder="94107" />
                </Grid.Col>
                <Grid.Col span={12}>
                  <Group justify="flex-end">
                    <Button variant="default">Cancel</Button>
                    <Button onClick={() => handleSubmit('Advanced Form')}>Save Address</Button>
                  </Group>
                </Grid.Col>
              </Grid>
            </Fieldset>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
