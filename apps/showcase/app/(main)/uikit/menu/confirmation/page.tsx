'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Card, Group, Stack, Text, Title } from '@nack/theme-benthic';

export default function MenuConfirmationPage() {
  return (
    <Card padding="lg" radius="md">
      <Stack gap="sm">
        <Title order={4}>Confirmation Step</Title>
        <Text size="sm" c="dimmed">
          Nested route preview for `/uikit/menu/confirmation`.
        </Text>
        <Group mt="xs">
          <Button component={Link} href="/uikit/menu" variant="default" size="sm">
            Back to Menu Demo
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}
