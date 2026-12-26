'use client';

import React, { useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Code,
  CopyButton,
  Group,
  Paper,
  SegmentedControl,
  Text,
  Tooltip,
} from '@mantine/core';
import { Check, Copy } from 'lucide-react';

interface BlockViewerProps {
  header: string;
  code: string;
  new?: boolean;
  free?: boolean;
  containerClassName?: string;
  previewStyle?: React.CSSProperties;
  children: React.ReactNode;
}

const BlockViewer = ({
  header,
  code,
  new: isNew,
  free,
  containerClassName,
  previewStyle,
  children,
}: BlockViewerProps) => {
  const [blockView, setBlockView] = useState<'PREVIEW' | 'CODE'>('PREVIEW');

  return (
    <Paper radius="md" withBorder mb="lg" style={{ overflow: 'hidden' }}>
      <Group
        justify="space-between"
        px="md"
        py="sm"
        style={{ borderBottom: '1px solid var(--mantine-color-default-border)' }}
      >
        <Group gap="xs">
          <Text fw={600} size="sm">
            {header}
          </Text>
          {isNew && (
            <Badge size="xs" variant="light" color="teal">
              NEW
            </Badge>
          )}
          {free && (
            <Badge size="xs" variant="outline">
              FREE
            </Badge>
          )}
        </Group>

        <Group gap="xs">
          <SegmentedControl
            size="xs"
            value={blockView}
            onChange={(value) => setBlockView(value as 'PREVIEW' | 'CODE')}
            data={[
              { label: 'Preview', value: 'PREVIEW' },
              { label: 'Code', value: 'CODE' },
            ]}
          />
          <CopyButton value={code} timeout={1800}>
            {({ copied, copy }) => (
              <Tooltip label={copied ? 'Copied!' : 'Copy code'}>
                <ActionIcon variant="default" size="sm" onClick={copy} aria-label="Copy code">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </ActionIcon>
              </Tooltip>
            )}
          </CopyButton>
        </Group>
      </Group>

      <Box p="md" className={containerClassName} style={previewStyle}>
        {blockView === 'PREVIEW' ? (
          children
        ) : (
          <Code block style={{ fontSize: '0.8rem', overflowX: 'auto' }}>
            {code}
          </Code>
        )}
      </Box>
    </Paper>
  );
};

export default BlockViewer;
