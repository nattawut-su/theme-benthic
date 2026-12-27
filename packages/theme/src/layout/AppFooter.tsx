'use client';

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
      className="benthic-footer"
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
