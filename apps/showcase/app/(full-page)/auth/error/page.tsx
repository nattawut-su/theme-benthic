'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Card, Container, Stack, Text, ThemeIcon, Title } from '@nack/theme-benthic';
import { AlertOctagon } from 'lucide-react';

export default function ErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Container size={460} w="100%">
        <Card padding="xl" radius="md" shadow="sm">
          <Stack align="center" ta="center" gap="md">
            <ThemeIcon size={56} radius="xl" color="red" variant="light">
              <AlertOctagon size={28} />
            </ThemeIcon>
            <Title order={2}>Error Occurred</Title>
            <Text size="sm" c="dimmed">
              The requested resource is temporarily unavailable. Please try again or return to the dashboard.
            </Text>
            <Button component={Link} href="/" mt="xs">
              Go to Dashboard
            </Button>
          </Stack>
        </Card>
      </Container>
    </div>
  );
}
