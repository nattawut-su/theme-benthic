'use client';

import React, { useState } from 'react';
import { Card, Grid, Select, Stack, Text, Textarea, TextInput, Title } from '@mantine/core';

function FloatingTextInput({
  label,
  value,
  onChange,
}: Readonly<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}>) {
  const [focused, setFocused] = useState(false);
  const floating = value.trim().length > 0 || focused;

  return (
    <div className="relative pt-2">
      <TextInput
        value={value}
        onChange={(e) => onChange(e.currentTarget.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        label={label}
        labelProps={{
          style: {
            position: 'absolute',
            zIndex: 1,
            pointerEvents: 'none',
            left: 12,
            top: floating ? 0 : 17,
            fontSize: floating ? '0.72rem' : '0.875rem',
            paddingInline: 4,
            backgroundColor: floating ? 'var(--mantine-color-body)' : 'transparent',
            color: focused ? 'var(--mantine-primary-color-filled)' : 'var(--mantine-color-dimmed)',
            transition: 'all 150ms ease',
          },
        }}
        styles={{
          input: {
            height: 44,
          },
        }}
      />
    </div>
  );
}

export default function FloatLabelPage() {
  const [name, setName] = useState('Benthic Explorer');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState<string | null>('Frontend Engineer');
  const [bio, setBio] = useState('');

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Float Label</Title>
        <Text size="sm" c="dimmed">
          Floating label pattern built on top of Mantine v10 TextInput and hybrid Tailwind positioning
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Grid gap="md">
          <Grid.Col span={{ base: 12, md: 4 }}>
            <FloatingTextInput label="Full Name" value={name} onChange={setName} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <FloatingTextInput label="Email Address" value={email} onChange={setEmail} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 4 }}>
            <FloatingTextInput label="Company" value={company} onChange={setCompany} />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Select
              label="Role"
              value={role}
              onChange={setRole}
              data={['Frontend Engineer', 'UI Architect', 'Product Designer', 'Full-Stack Developer']}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <Textarea
              label="Bio"
              placeholder="Tell us about your project..."
              value={bio}
              onChange={(e) => setBio(e.currentTarget.value)}
              minRows={2}
            />
          </Grid.Col>
        </Grid>
      </Card>
    </Stack>
  );
}
