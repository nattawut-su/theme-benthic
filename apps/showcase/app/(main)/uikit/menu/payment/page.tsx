'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Card, Group, Stack, Text, Title } from '@nack/theme-benthic';

export default function MenuPaymentPage() {
  return (
    <Card padding="lg" radius="md">
      <Stack gap="sm">
        <Title order={4}>Payment Step</Title>
        <Text size="sm" c="dimmed">
          Nested route preview for `/uikit/menu/payment`.
        </Text>
        <Group mt="xs">
          <Button component={Link} href="/uikit/menu" variant="default" size="sm">
            Back to Menu Demo
          </Button>
          <Button component={Link} href="/uikit/menu/confirmation" size="sm">
            Proceed to Confirmation
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}
