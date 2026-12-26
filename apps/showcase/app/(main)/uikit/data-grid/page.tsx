'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  Avatar,
  Badge,
  Button,
  Card,
  Code,
  Group,
  Progress,
  SegmentedControl,
  Stack,
  Switch,
  Tabs,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  DataGrid,
  type ColumnFiltersState,
  type DataGridColumnDef,
  type DataGridLabels,
  type DataGridSelectionMode,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from '@nack/theme-benthic';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Database,
  Eye,
  Flag,
  MousePointerClick,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import { CustomerService } from '@/demo/service/CustomerService';
import type { Demo } from '@/types/demo';

function matchesCustomerColumnFilter(
  customer: Demo.Customer,
  filter: ColumnFiltersState[number]
): boolean {
  const val = String(filter.value ?? '').trim().toLowerCase();
  if (!val) return true;

  switch (filter.id) {
    case 'name':
      return (customer.name ?? '').toLowerCase().includes(val);
    case 'country':
      return (customer.country?.name ?? '').toLowerCase().includes(val);
    case 'representative':
      return (customer.representative?.name ?? '').toLowerCase().includes(val);
    case 'status':
      return (customer.status ?? '').toLowerCase() === val;
    default:
      return true;
  }
}

function matchesCustomerFilters(
  customer: Demo.Customer,
  query: string,
  columnFilters: ColumnFiltersState
): boolean {
  if (query) {
    const hay = [
      customer.name,
      customer.company,
      customer.country?.name,
      customer.representative?.name,
      customer.status,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (!hay.includes(query)) return false;
  }

  return columnFilters.every((filter) => matchesCustomerColumnFilter(customer, filter));
}

function compareCustomersByField(a: Demo.Customer, b: Demo.Customer, fieldId: string): number {
  switch (fieldId) {
    case 'name':
      return (a.name ?? '').localeCompare(b.name ?? '');
    case 'country':
      return (a.country?.name ?? '').localeCompare(b.country?.name ?? '');
    case 'representative':
      return (a.representative?.name ?? '').localeCompare(b.representative?.name ?? '');
    case 'balance':
      return Number(a.balance ?? 0) - Number(b.balance ?? 0);
    case 'activity':
      return Number(a.activity ?? 0) - Number(b.activity ?? 0);
    case 'status':
      return (a.status ?? '').localeCompare(b.status ?? '');
    default:
      return 0;
  }
}

function sortCustomers(customers: Demo.Customer[], sorting: SortingState): Demo.Customer[] {
  if (sorting.length === 0) return customers;
  return [...customers].sort((a, b) => {
    for (const sort of sorting) {
      const cmp = compareCustomersByField(a, b, sort.id);
      if (cmp !== 0) return sort.desc ? -cmp : cmp;
    }
    return 0;
  });
}

const STATUS_COLOR: Record<string, string> = {
  qualified: 'teal',
  unqualified: 'red',
  negotiation: 'orange',
  new: 'benthic',
  renewal: 'indigo',
  proposal: 'pink',
};

const STATUS_OPTIONS = [
  { value: 'qualified', label: 'Qualified' },
  { value: 'negotiation', label: 'Negotiation' },
  { value: 'new', label: 'New' },
  { value: 'renewal', label: 'Renewal' },
  { value: 'proposal', label: 'Proposal' },
  { value: 'unqualified', label: 'Unqualified' },
];

const THAI_LABELS: Partial<DataGridLabels> = {
  searchPlaceholder: 'ค้นหาลูกค้า ประเทศ หรือผู้ดูแล...',
  filtersButton: 'ตัวกรอง',
  resetFilters: 'ล้างตัวกรอง',
  columnsButton: 'คอลัมน์',
  columnsMenuLabel: 'แสดง/ซ่อนคอลัมน์',
  densityButton: 'ความหนาแน่น',
  densityMenuLabel: 'ความสูงแถว',
  densityCompact: 'กระชับ',
  densityNormal: 'ปกติ',
  densityComfortable: 'โปร่ง',
  selectedCount: (count) => `เลือกแล้ว ${count} รายการ`,
  clearSelection: 'ล้างการเลือก',
  actionsHeader: 'จัดการ',
  emptyTitle: 'ไม่พบข้อมูลที่ตรงเงื่อนไข',
  emptyDescription: 'ลองปรับคำค้นหาหรือล้างตัวกรองแล้วลองใหม่อีกครั้ง',
  errorTitle: 'ไม่สามารถโหลดข้อมูลได้',
  retryButton: 'ลองใหม่',
  rowsPerPage: 'แถวต่อหน้า',
  showingRange: (from, to, total) => `แสดง ${from}–${to} จาก ${total} รายการ`,
  noRowsSummary: 'แสดง 0 จาก 0 รายการ',
  filterSelectAll: 'ทั้งหมด',
};

function formatCurrency(value: number | string | undefined): string {
  return Number(value ?? 0).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
  });
}

function getCustomerId(customer: Demo.Customer, index: number): string {
  return String(customer.id ?? `customer-${index}`);
}

export default function DataGridDemoPage() {
  const [customers, setCustomers] = useState<Demo.Customer[]>([]);

  useEffect(() => {
    let active = true;
    CustomerService.getCustomersMedium().then((data) => {
      if (active) setCustomers(data);
    });
    return () => {
      active = false;
    };
  }, []);

  // --- Shared Customer Columns ---
  const customerColumns = useMemo<DataGridColumnDef<Demo.Customer>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Customer',
        meta: {
          minWidth: 170,
          filterVariant: 'text',
          filterPlaceholder: 'Filter customer...',
        },
        cell: ({ row }) => (
          <Stack gap={0}>
            <Text size="sm" fw={500}>
              {row.original.name}
            </Text>
            {row.original.company && (
              <Text size="xs" c="dimmed" truncate>
                {row.original.company}
              </Text>
            )}
          </Stack>
        ),
      },
      {
        id: 'country',
        accessorFn: (row) => row.country?.name ?? '',
        header: 'Country',
        meta: {
          minWidth: 130,
          filterVariant: 'text',
          filterPlaceholder: 'Filter country...',
        },
      },
      {
        id: 'representative',
        accessorFn: (row) => row.representative?.name ?? '',
        header: 'Representative',
        meta: {
          minWidth: 170,
          filterVariant: 'text',
          filterPlaceholder: 'Filter rep...',
        },
        cell: ({ row }) => (
          <Group gap="xs" wrap="nowrap">
            <Avatar
              src={`/demo/images/avatar/${row.original.representative.image}`}
              size={24}
              radius="xl"
            />
            <Text size="sm">{row.original.representative.name}</Text>
          </Group>
        ),
      },
      {
        accessorKey: 'balance',
        header: 'Balance',
        meta: { align: 'right', width: 130 },
        cell: ({ row }) => (
          <Text size="sm" ff="monospace">
            {formatCurrency(row.original.balance)}
          </Text>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        meta: {
          width: 140,
          filterVariant: 'select',
          filterOptions: STATUS_OPTIONS,
          filterPlaceholder: 'All statuses',
        },
        cell: ({ row }) => (
          <Badge variant="light" color={STATUS_COLOR[row.original.status ?? ''] ?? 'gray'}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: 'activity',
        header: 'Activity',
        meta: { width: 130 },
        cell: ({ row }) => (
          <Group gap="xs" wrap="nowrap">
            <Progress value={row.original.activity ?? 0} size="sm" style={{ flex: 1 }} />
            <Text size="xs" c="dimmed" w={32} ta="right">
              {row.original.activity ?? 0}%
            </Text>
          </Group>
        ),
      },
    ],
    []
  );

  // --- Scenario 2: Select on Row Click state ---
  const [clickSelectionMode, setClickSelectionMode] = useState<'multi' | 'single'>('multi');
  const [clickRowSelection, setClickRowSelection] = useState<RowSelectionState>({});

  const handleClickModeChange = (value: string) => {
    const nextMode = value as 'multi' | 'single';
    setClickSelectionMode(nextMode);
    setClickRowSelection({});
  };

  const clickSelectedCustomers = useMemo(() => {
    const selectedSet = new Set(
      Object.keys(clickRowSelection).filter((key) => Boolean(clickRowSelection[key]))
    );
    return customers.filter((customer, idx) => selectedSet.has(getCustomerId(customer, idx)));
  }, [customers, clickRowSelection]);

  // --- Scenario 3: Server-Side / Async Simulation state ---
  const [serverPagination, setServerPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 6,
  });
  const [serverSorting, setServerSorting] = useState<SortingState>([
    { id: 'balance', desc: true },
  ]);
  const [serverColumnFilters, setServerColumnFilters] = useState<ColumnFiltersState>([]);
  const [serverGlobalFilter, setServerGlobalFilter] = useState('');
  const [serverResult, setServerResult] = useState<{
    resolvedKey: string;
    rows: Demo.Customer[];
    total: number;
    error: string | null;
  }>({
    resolvedKey: '',
    rows: [],
    total: 0,
    error: null,
  });
  const [simulateError, setSimulateError] = useState(false);
  const [simulateEmpty, setSimulateEmpty] = useState(false);
  const [useThaiLabels, setUseThaiLabels] = useState(false);
  const [requestSeq, setRequestSeq] = useState(0);

  const triggerReload = useCallback(() => {
    setSimulateError(false);
    setRequestSeq((seq) => seq + 1);
  }, []);

  const serverQueryKey = useMemo(
    () =>
      JSON.stringify({
        len: customers.length,
        serverPagination,
        serverSorting,
        serverColumnFilters,
        serverGlobalFilter,
        simulateError,
        simulateEmpty,
        requestSeq,
      }),
    [
      customers.length,
      serverPagination,
      serverSorting,
      serverColumnFilters,
      serverGlobalFilter,
      simulateError,
      simulateEmpty,
      requestSeq,
    ]
  );

  const serverLoading = customers.length > 0 && serverResult.resolvedKey !== serverQueryKey;
  const serverRows = serverResult.rows;
  const serverTotal = serverResult.total;
  const serverError = serverLoading ? null : serverResult.error;

  useEffect(() => {
    if (customers.length === 0) return;

    const timer = setTimeout(() => {
      if (simulateError) {
        setServerResult({
          resolvedKey: serverQueryKey,
          rows: [],
          total: 0,
          error: '503 Service Unavailable — simulated backend timeout.',
        });
        return;
      }

      if (simulateEmpty) {
        setServerResult({
          resolvedKey: serverQueryKey,
          rows: [],
          total: 0,
          error: null,
        });
        return;
      }

      const q = serverGlobalFilter.trim().toLowerCase();
      const filtered = customers.filter((customer) =>
        matchesCustomerFilters(customer, q, serverColumnFilters)
      );
      const result = sortCustomers(filtered, serverSorting);

      const start = serverPagination.pageIndex * serverPagination.pageSize;
      setServerResult({
        resolvedKey: serverQueryKey,
        rows: result.slice(start, start + serverPagination.pageSize),
        total: result.length,
        error: null,
      });
    }, 320);

    return () => clearTimeout(timer);
  }, [
    customers,
    serverQueryKey,
    serverPagination,
    serverSorting,
    serverColumnFilters,
    serverGlobalFilter,
    simulateError,
    simulateEmpty,
  ]);

  return (
    <Stack gap="lg">
      <div>
        <Group gap="xs" align="center">
          <Title order={3}>Data Grid</Title>
          <Badge variant="light" size="sm">
            TanStack Table v9
          </Badge>
        </Group>
        <Text size="sm" c="dimmed">
          Reusable enterprise DataGrid from @nack/theme-benthic with client &amp; server modes,
          multi-sort (Shift+click), toggleable column filters, density, column visibility, and
          select-on-row-click
        </Text>
      </div>

      <Tabs defaultValue="enterprise" keepMounted={false}>
        <Tabs.List mb="md">
          <Tabs.Tab value="enterprise" leftSection={<Database size={15} />}>
            Enterprise Client-Side
          </Tabs.Tab>
          <Tabs.Tab value="row-click" leftSection={<MousePointerClick size={15} />}>
            Select on Row Click
          </Tabs.Tab>
          <Tabs.Tab value="server-side" leftSection={<Cloud size={15} />}>
            Server-Side &amp; Async
          </Tabs.Tab>
        </Tabs.List>

        {/* --- Scenario 1: Full Enterprise Client-Side --- */}
        <Tabs.Panel value="enterprise">
          <DataGrid
            data={customers}
            columns={customerColumns}
            getRowId={getCustomerId}
            initialPageSize={8}
            pageSizeOptions={[5, 8, 15, 25]}
            selectionMode="multi"
            stickyHeader
            maxHeight={480}
            striped
            bulkActions={({ selectedRowIds, clearSelection }) => (
              <>
                <Button
                  size="xs"
                  variant="light"
                  color="teal"
                  leftSection={<CheckCircle2 size={14} />}
                  onClick={() => {
                    notifications.show({
                      title: 'Bulk Approved',
                      message: `Approved ${selectedRowIds.length} customer(s).`,
                      color: 'teal',
                    });
                    clearSelection();
                  }}
                >
                  Approve
                </Button>
                <Button
                  size="xs"
                  variant="light"
                  color="orange"
                  leftSection={<Flag size={14} />}
                  onClick={() => {
                    notifications.show({
                      title: 'Flagged for Review',
                      message: `Flagged ${selectedRowIds.length} customer(s).`,
                      color: 'orange',
                    });
                  }}
                >
                  Flag
                </Button>
              </>
            )}
            rowActions={(customer) => (
              <>
                <Tooltip label="Quick View" openDelay={300}>
                  <ActionIcon
                    size="sm"
                    variant="subtle"
                    aria-label={`View ${customer.name}`}
                    onClick={() =>
                      notifications.show({
                        title: customer.name ?? 'Customer',
                        message: `${customer.country?.name ?? 'Unknown'} • ${formatCurrency(customer.balance)}`,
                      })
                    }
                  >
                    <Eye size={14} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Edit Customer" openDelay={300}>
                  <ActionIcon
                    size="sm"
                    variant="subtle"
                    aria-label={`Edit ${customer.name}`}
                    onClick={() =>
                      notifications.show({
                        title: 'Edit Action',
                        message: `Opened editor for ${customer.name}`,
                        color: 'benthic',
                      })
                    }
                  >
                    <Pencil size={14} />
                  </ActionIcon>
                </Tooltip>
              </>
            )}
          />
        </Tabs.Panel>

        {/* --- Scenario 2: Select on Row Click --- */}
        <Tabs.Panel value="row-click">
          <Stack gap="md">
            <Card padding="md" radius="md" withBorder>
              <Group justify="space-between" wrap="wrap" gap="sm">
                <Stack gap={2}>
                  <Text size="sm" fw={600}>
                    Click anywhere on a row to toggle selection
                  </Text>
                  <Text size="xs" c="dimmed">
                    Interactive elements inside cells (buttons, links, checkboxes) are automatically
                    excluded so row actions never trigger accidental selection.
                  </Text>
                </Stack>

                <SegmentedControl
                  size="xs"
                  value={clickSelectionMode}
                  onChange={handleClickModeChange}
                  data={[
                    { value: 'multi', label: 'Multi-select' },
                    { value: 'single', label: 'Single-select' },
                  ]}
                />
              </Group>
            </Card>

            <DataGrid
              data={customers.slice(0, 18)}
              columns={customerColumns}
              getRowId={getCustomerId}
              initialPageSize={6}
              pageSizeOptions={[6, 12, 18]}
              selectionMode={clickSelectionMode as DataGridSelectionMode}
              rowSelection={clickRowSelection}
              onRowSelectionChange={setClickRowSelection}
              selectOnRowClick
              rowActions={(customer) => (
                <Button
                  size="xs"
                  variant="light"
                  onClick={() =>
                    notifications.show({
                      title: 'Row Button Clicked',
                      message: `Inspecting ${customer.name} (row selection unchanged)`,
                    })
                  }
                >
                  Inspect
                </Button>
              )}
              rowActionsWidth={110}
            />

            <Card padding="md" radius="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" fw={600}>
                  Selected Payload ({clickSelectedCustomers.length})
                </Text>
                {clickSelectedCustomers.length > 0 && (
                  <Button size="xs" variant="subtle" onClick={() => setClickRowSelection({})}>
                    Reset Selection
                  </Button>
                )}
              </Group>
              {clickSelectedCustomers.length === 0 ? (
                <Text size="xs" c="dimmed">
                  Click any row above to see selected records here.
                </Text>
              ) : (
                <Code block>
                  {JSON.stringify(
                    clickSelectedCustomers.map((c) => ({
                      id: c.id,
                      name: c.name,
                      status: c.status,
                      balance: c.balance,
                    })),
                    null,
                    2
                  )}
                </Code>
              )}
            </Card>
          </Stack>
        </Tabs.Panel>

        {/* --- Scenario 3: Server-Side / Async Mode --- */}
        <Tabs.Panel value="server-side">
          <Stack gap="md">
            <Card padding="md" radius="md" withBorder>
              <Group justify="space-between" wrap="wrap" gap="sm">
                <Group gap="md" wrap="wrap">
                  <Switch
                    size="sm"
                    label="Simulate API Error"
                    checked={simulateError}
                    onChange={(e) => setSimulateError(e.currentTarget.checked)}
                  />
                  <Switch
                    size="sm"
                    label="Simulate Empty Result"
                    checked={simulateEmpty}
                    onChange={(e) => setSimulateEmpty(e.currentTarget.checked)}
                  />
                  <Switch
                    size="sm"
                    label="Thai Labels (i18n)"
                    checked={useThaiLabels}
                    onChange={(e) => setUseThaiLabels(e.currentTarget.checked)}
                  />
                </Group>

                <Group gap="xs">
                  <Button
                    size="xs"
                    variant="default"
                    leftSection={<RefreshCw size={14} />}
                    onClick={triggerReload}
                  >
                    Refetch
                  </Button>
                  {simulateError && (
                    <Badge color="red" variant="light" leftSection={<AlertTriangle size={12} />}>
                      Error mode active
                    </Badge>
                  )}
                </Group>
              </Group>
            </Card>

            <DataGrid
              data={serverRows}
              columns={customerColumns}
              getRowId={getCustomerId}
              manualPagination
              manualSorting
              manualFiltering
              rowCount={serverTotal}
              pagination={serverPagination}
              onPaginationChange={setServerPagination}
              sorting={serverSorting}
              onSortingChange={(updater) => {
                setServerSorting(updater);
                setServerPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              columnFilters={serverColumnFilters}
              onColumnFiltersChange={(updater) => {
                setServerColumnFilters(updater);
                setServerPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              globalFilter={serverGlobalFilter}
              onGlobalFilterChange={(updater) => {
                setServerGlobalFilter(updater);
                setServerPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
              pageSizeOptions={[6, 10, 20]}
              isLoading={serverLoading}
              error={serverError}
              onRetry={triggerReload}
              initialShowFilters
              labels={useThaiLabels ? THAI_LABELS : undefined}
            />
          </Stack>
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
