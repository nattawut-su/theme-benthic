'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Card, Container, Stack, Text, ThemeIcon, Title } from '@nack/theme-benthic';
import { ShieldAlert } from 'lucide-react';

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Container size={460} w="100%">
        <Card padding="xl" radius="md" shadow="sm">
          <Stack align="center" ta="center" gap="md">
            <ThemeIcon size={56} radius="xl" color="orange" variant="light">
              <ShieldAlert size={28} />
            </ThemeIcon>
            <Title order={2}>Access Denied</Title>
            <Text size="sm" c="dimmed">
              You do not have the required permissions to view this page. Contact your workspace administrator.
            </Text>
            <Button component={Link} href="/" mt="xs">
              Return to Dashboard
            </Button>
          </Stack>
        </Card>
      </Container>
    </div>
  );
}
