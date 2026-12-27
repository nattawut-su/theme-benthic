'use client';

import React, { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Group,
  Stack,
  Table,
  Text,
  Title,
  Tree,
  useTree,
  type RenderTreeNodePayload,
  type TreeNodeData,
} from '@mantine/core';
import { ChevronDown, ChevronRight, FileText, Folder, FolderOpen } from 'lucide-react';

const treeData: TreeNodeData[] = [
  {
    value: 'packages',
    label: 'packages',
    children: [
      {
        value: 'packages/theme',
        label: 'theme (@nattawut-su/theme-benthic)',
        children: [
          { value: 'packages/theme/layout', label: 'layout/layout.tsx' },
          { value: 'packages/theme/presets', label: 'theme/presets.ts' },
          { value: 'packages/theme/styles', label: 'styles/theme.css' },
        ],
      },
    ],
  },
  {
    value: 'apps',
    label: 'apps',
    children: [
      {
        value: 'apps/showcase',
        label: 'showcase (@nattawut-su/showcase)',
        children: [
          { value: 'apps/showcase/layout', label: 'app/layout.tsx' },
          { value: 'apps/showcase/page', label: 'app/(main)/page.tsx' },
        ],
      },
    ],
  },
  {
    value: 'package.json',
    label: 'package.json',
  },
];

interface TreeRow {
  key: string;
  name: string;
  size: string;
  type: string;
  children?: TreeRow[];
}

const treeTableRows: TreeRow[] = [
  {
    key: '0',
    name: 'Applications',
    size: '200mb',
    type: 'Folder',
    children: [
      { key: '0-0', name: 'Next.js Showcase', size: '125mb', type: 'App' },
      { key: '0-1', name: 'Theme Library', size: '75mb', type: 'Package' },
    ],
  },
  {
    key: '1',
    name: 'Documents',
    size: '42mb',
    type: 'Folder',
    children: [
      { key: '1-0', name: 'Architecture.pdf', size: '24mb', type: 'PDF' },
      { key: '1-1', name: 'DesignTokens.json', size: '18mb', type: 'JSON' },
    ],
  },
];

function ExpandChevron({
  hasChildren,
  expanded,
}: Readonly<{ hasChildren: boolean; expanded: boolean }>) {
  if (!hasChildren) return <span className="inline-block w-3.5" />;
  return expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />;
}

function LeafIcon({
  hasChildren,
  expanded,
}: Readonly<{ hasChildren: boolean; expanded: boolean }>) {
  if (!hasChildren) return <FileText size={15} />;
  return expanded ? <FolderOpen size={15} /> : <Folder size={15} />;
}

export default function TreeDemoPage() {
  const tree = useTree({
    initialExpandedState: { packages: true, 'packages/theme': true, apps: true },
  });
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({ '0': true, '1': true });

  const renderNode = ({ node, expanded, hasChildren, elementProps, store: ctrl }: RenderTreeNodePayload) => {
    const checked = ctrl.isNodeChecked(node.value);
    const indeterminate = ctrl.isNodeIndeterminate(node.value);

    return (
      <Group gap={6} {...elementProps} py={4}>
        <ExpandChevron hasChildren={hasChildren} expanded={expanded} />
        <Checkbox.Indicator
          checked={checked}
          indeterminate={indeterminate}
          size="xs"
          onClick={(e) => {
            e.stopPropagation();
            if (checked) {
              ctrl.uncheckNode(node.value);
            } else {
              ctrl.checkNode(node.value);
            }
          }}
        />
        <LeafIcon hasChildren={hasChildren} expanded={expanded} />
        <Text size="sm">{node.label}</Text>
      </Group>
    );
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Tree &amp; TreeTable</Title>
        <Text size="sm" c="dimmed">
          Native Mantine v10 Tree component with useTree state management and checkboxes
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Group justify="space-between" mb="md" wrap="wrap">
          <Title order={5}>Mantine v10 Interactive Tree</Title>
          <Group gap="xs">
            <Button size="xs" variant="default" onClick={() => tree.expandAllNodes()}>
              Expand All
            </Button>
            <Button size="xs" variant="default" onClick={() => tree.collapseAllNodes()}>
              Collapse All
            </Button>
            <Button size="xs" variant="light" onClick={() => tree.checkAllNodes()}>
              Check All
            </Button>
            <Button size="xs" variant="subtle" onClick={() => tree.uncheckAllNodes()}>
              Uncheck All
            </Button>
          </Group>
        </Group>

        <Tree data={treeData} store={tree} levelOffset={24} renderNode={renderNode} />

        <Group mt="md" gap="xs">
          <Text size="xs" c="dimmed">
            Checked nodes:
          </Text>
          {tree.checkedState.length === 0 ? (
            <Text size="xs" c="dimmed">
              None
            </Text>
          ) : (
            tree.checkedState.map((val) => (
              <Badge key={val} size="xs" variant="light">
                {val}
              </Badge>
            ))
          )}
        </Group>
      </Card>

      <Card padding="lg" radius="md">
        <Title order={5} mb="md">
          Hierarchical TreeTable
        </Title>
        <Table striped highlightOnHover verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Size</Table.Th>
              <Table.Th>Type</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {treeTableRows.map((row) => (
              <React.Fragment key={row.key}>
                <Table.Tr
                  style={{ cursor: 'pointer' }}
                  onClick={() => setExpandedRows((prev) => ({ ...prev, [row.key]: !prev[row.key] }))}
                >
                  <Table.Td>
                    <Group gap="xs">
                      {expandedRows[row.key] ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                      <Folder size={15} />
                      <Text size="sm" fw={600}>
                        {row.name}
                      </Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>{row.size}</Table.Td>
                  <Table.Td>
                    <Badge size="xs" variant="light">
                      {row.type}
                    </Badge>
                  </Table.Td>
                </Table.Tr>
                {expandedRows[row.key] &&
                  row.children?.map((child) => (
                    <Table.Tr key={child.key}>
                      <Table.Td pl="xl">
                        <Group gap="xs">
                          <FileText size={14} />
                          <Text size="sm">{child.name}</Text>
                        </Group>
                      </Table.Td>
                      <Table.Td>{child.size}</Table.Td>
                      <Table.Td>
                        <Badge size="xs" variant="outline">
                          {child.type}
                        </Badge>
                      </Table.Td>
                    </Table.Tr>
                  ))}
              </React.Fragment>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    </Stack>
  );
}
