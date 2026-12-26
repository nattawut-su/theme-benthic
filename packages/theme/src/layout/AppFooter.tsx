'use client';

import React from 'react';
import { Group, Text } from '@mantine/core';

export interface AppFooterProps {
  brandName?: string;
}

const AppFooter = ({ brandName = 'Benthic Theme' }: AppFooterProps) => {
  return (
    <Group
      component="footer"
      justify="center"
      gap={6}
      pt="md"
      mt="auto"
      style={{ borderTop: '1px solid var(--mantine-color-default-border)' }}
    >
      <Text size="sm" c="dimmed">
        Powered by
      </Text>
      <Text size="sm" fw={600}>
        {brandName}
      </Text>
    </Group>
  );
};

export default AppFooter;
