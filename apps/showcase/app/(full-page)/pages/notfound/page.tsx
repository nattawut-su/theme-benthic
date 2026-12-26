'use client';

import React from 'react';
import Link from 'next/link';
import { Badge, Button, Card, Container, Group, Stack, Text, Title } from '@nack/theme-benthic';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Container size={480} w="100%">
        <Card padding="xl" radius="md" shadow="sm">
          <Stack align="center" ta="center" gap="md">
            <Badge size="xl" variant="light">
              404
            </Badge>
            <Title order={2}>Page Not Found</Title>
            <Text size="sm" c="dimmed">
              The route you requested could not be found in this Benthic workspace.
            </Text>
            <Group mt="xs">
              <Button component={Link} href="/">
                Back to Dashboard
              </Button>
              <Button component={Link} href="/landing" variant="outline">
                Landing Page
              </Button>
            </Group>
          </Stack>
        </Card>
      </Container>
    </div>
  );
}
