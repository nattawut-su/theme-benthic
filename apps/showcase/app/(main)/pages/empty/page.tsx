'use client';

import React from 'react';
import { Card, Stack, Text, Title } from '@nack/theme-benthic';

export default function EmptyPage() {
  return (
    <Card padding="xl" radius="md">
      <Stack gap="xs">
        <Title order={4}>Empty Page</Title>
        <Text size="sm" c="dimmed">
          Use this page as a clean starting point for your custom Benthic route.
        </Text>
      </Stack>
    </Card>
  );
}
