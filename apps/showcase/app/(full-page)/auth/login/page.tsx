'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Anchor,
  Button,
  Card,
  Checkbox,
  Container,
  Group,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Waves } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('demo@benthic.dev');
  const [password, setPassword] = useState('benthic-v10');

  const handleSignIn = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    notifications.show({
      title: 'Welcome back',
      message: `Signed in as ${email}`,
      color: 'teal',
    });
    router.push('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Container size={420} w="100%">
        <Stack align="center" mb="lg" gap="xs">
          <ThemeIcon size={48} radius="md" variant="filled">
            <Waves size={24} />
          </ThemeIcon>
          <Title order={2}>Sign in to Benthic</Title>
          <Text size="sm" c="dimmed">
            Enter your credentials to access the dashboard
          </Text>
        </Stack>

        <Card padding="xl" radius="md" shadow="sm">
          <form onSubmit={handleSignIn}>
            <Stack gap="md">
              <TextInput
                label="Email"
                placeholder="you@benthic.dev"
                required
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
              />
              <PasswordInput
                label="Password"
                placeholder="Your password"
                required
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
              />
              <Group justify="space-between">
                <Checkbox label="Remember me" defaultChecked />
                <Anchor component={Link} href="/documentation" size="sm">
                  Forgot password?
                </Anchor>
              </Group>
              <Button type="submit" fullWidth mt="xs">
                Sign In
              </Button>
            </Stack>
          </form>
        </Card>
      </Container>
    </div>
  );
}
