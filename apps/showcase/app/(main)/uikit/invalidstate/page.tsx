'use client';

import React from 'react';
import {
  Autocomplete,
  Card,
  Checkbox,
  Grid,
  MultiSelect,
  NumberInput,
  PasswordInput,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@nack/theme-benthic';

export default function InvalidStatePage() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Invalid State</Title>
        <Text size="sm" c="dimmed">
          Built-in accessible error states (`aria-invalid` + error messages) across all Mantine v10 inputs
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Grid gap="md">
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack gap="md">
              <TextInput label="Username" placeholder="Enter username" error="Username is required" />
              <Autocomplete
                label="Country"
                placeholder="Search country"
                data={['Thailand', 'Japan', 'United States']}
                error="Please select a supported country"
              />
              <NumberInput label="Budget" defaultValue={-50} error="Budget must be greater than zero" />
              <PasswordInput label="Password" defaultValue="123" error="Password must be at least 8 characters" />
            </Stack>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 6 }}>
            <Stack gap="md">
              <Select
                label="Department"
                placeholder="Pick department"
                data={['Engineering', 'Design', 'Operations']}
                error="Department selection is mandatory"
              />
              <MultiSelect
                label="Assigned Tags"
                placeholder="Select at least one tag"
                data={['Critical', 'Release', 'Theme', 'UI']}
                error="At least one tag must be selected"
              />
              <Textarea label="Description" placeholder="Explain the issue" error="Description cannot be empty" />
              <Checkbox label="I agree to the terms of service" error="You must accept terms before continuing" />
            </Stack>
          </Grid.Col>
        </Grid>
      </Card>
    </Stack>
  );
}
