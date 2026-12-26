'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Code,
  Group,
  type MantineSize,
  Progress,
  SegmentedControl,
  Stack,
  Switch,
  Tabs,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import {
  DataGrid,
  type DataGridColumnDef,
  type DataGridFeatures,
  type DataGridLabels,
  type OperatorFilterValue,
  selectFilterFn,
  textFilterFn,
  useDataGrid,
} from '@mantine/data-grid';
import { notifications } from '@mantine/notifications';
import type {
  CellContext,
  ColumnFiltersState,
  PaginationState,
  RowSelectionState,
  SortingState,
} from '@tanstack/react-table';
import {
  AlertCircle,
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

type CustomerCellContext = CellContext<DataGridFeatures, Demo.Customer, unknown>;

function toTrimmedLowerString(val: unknown): string {
  if (typeof val === 'string') return val.trim().toLowerCase();
  if (typeof val === 'number' || typeof val === 'boolean') {
    return String(val).trim().toLowerCase();
  }
  return '';
}

function extractTextFilterValue(raw: unknown): { operator: string; value: string } {
  if (raw && typeof raw === 'object' && 'value' in raw) {
    const opVal = raw as OperatorFilterValue;
    return {
      operator: opVal.operator ?? 'contains',
      value: toTrimmedLowerString(opVal.value),
    };
  }
  return { operator: 'contains', value: toTrimmedLowerString(raw) };
}

function matchesTextOperator(fieldValue: string, raw: unknown): boolean {
  const { operator, value } = extractTextFilterValue(raw);
  if (!value && operator !== 'isEmpty' && operator !== 'isNotEmpty') return true;
  const normalized = fieldValue.toLowerCase();

  switch (operator) {
    case 'equals':
      return normalized === value;
    case 'notEquals':
      return normalized !== value;
    case 'startsWith':
      return normalized.startsWith(value);
    case 'endsWith':
      return normalized.endsWith(value);
    case 'notContains':
      return !normalized.includes(value);
    case 'isEmpty':
      return normalized.length === 0;
    case 'isNotEmpty':
      return normalized.length > 0;
    default:
      return normalized.includes(value);
  }
}

function matchesCustomerColumnFilter(
  customer: Demo.Customer,
  filter: ColumnFiltersState[number]
): boolean {
  if (filter.id === 'status') {
    const selected = (Array.isArray(filter.value) ? filter.value : [filter.value])
      .filter((v): v is string => typeof v === 'string' && v.length > 0)
      .map((v) => v.toLowerCase());
    if (selected.length === 0) return true;
    return selected.includes((customer.status ?? '').toLowerCase());
  }

  switch (filter.id) {
    case 'name':
      return matchesTextOperator(customer.name ?? '', filter.value);
    case 'country':
      return matchesTextOperator(customer.country?.name ?? '', filter.value);
    case 'representative':
      return matchesTextOperator(customer.representative?.name ?? '', filter.value);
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
  globalFilterPlaceholder: 'ค้นหาลูกค้า ประเทศ หรือผู้ดูแล...',
  columnVisibilityLabel: 'คอลัมน์',
  selectAll: 'เลือกทุกแถว',
  selectRow: 'เลือกแถว',
  pageSize: '{count} / หน้า',
  pageSizeLabel: 'แถวต่อหน้า',
  footerRange: '{from}–{to} จาก {total}',
  footerRangeLong: 'แสดง {from}–{to} จาก {total} รายการ',
  footerRows: '{count} รายการ',
  footerRowsOne: '{count} รายการ',
  footerSelected: 'เลือกแล้ว {count} รายการ',
  footerPage: 'หน้า {page} จาก {total}',
  exportLabel: 'ส่งออก',
  exportCopy: 'คัดลอกไปยังคลิปบอร์ด',
  exportCopied: 'คัดลอกแล้ว',
  rowCount: '{count} รายการ',
  rowCountOne: '{count} รายการ',
  rowCountFiltered: '{filtered} จาก {count} รายการ',
  selectionBarSelected: 'เลือกแล้ว {count} รายการ',
  selectionBarClear: 'ล้างการเลือก',
  clearFilters: 'ล้างตัวกรอง',
  clearFilter: 'ล้างตัวกรอง',
  filterValuePlaceholder: 'พิมพ์คำค้น...',
  filterSearchPlaceholder: 'ค้นหาตัวเลือก...',
  filterNothingFound: 'ไม่พบตัวเลือก',
  filterSelectedCount: 'เลือกแล้ว {count}',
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

function CustomerNameCell({ row }: Readonly<CustomerCellContext>) {
  return (
    <Stack gap={0}>
      <Text size="sm" fw={500} truncate>
        {row.original.name}
      </Text>
      {row.original.company && (
        <Text size="xs" c="dimmed" truncate>
          {row.original.company}
        </Text>
      )}
    </Stack>
  );
}

function CustomerRepresentativeCell({ row }: Readonly<CustomerCellContext>) {
  return (
    <Group gap="xs" wrap="nowrap">
      <Avatar
        src={`/demo/images/avatar/${row.original.representative.image}`}
        size={24}
        radius="xl"
      />
      <Text size="sm" truncate>
        {row.original.representative.name}
      </Text>
    </Group>
  );
}

function CustomerBalanceCell({ row }: Readonly<CustomerCellContext>) {
  return (
    <Text size="sm" ff="monospace">
      {formatCurrency(row.original.balance)}
    </Text>
  );
}

function CustomerStatusCell({ row }: Readonly<CustomerCellContext>) {
  return (
    <Badge variant="light" color={STATUS_COLOR[row.original.status ?? ''] ?? 'gray'}>
      {row.original.status}
    </Badge>
  );
}

function CustomerActivityCell({ row }: Readonly<CustomerCellContext>) {
  return (
    <Group gap="xs" wrap="nowrap">
      <Progress value={row.original.activity ?? 0} size="sm" style={{ flex: 1 }} />
      <Text size="xs" c="dimmed" w={32} ta="right">
        {row.original.activity ?? 0}%
      </Text>
    </Group>
  );
}

function EnterpriseCustomerActionsCell({ row }: Readonly<CustomerCellContext>) {
  const customer = row.original;
  return (
    <Group gap={4} justify="flex-end" wrap="nowrap">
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
    </Group>
  );
}

function InspectCustomerActionsCell({ row }: Readonly<CustomerCellContext>) {
  const customer = row.original;
  return (
    <Group gap={4} justify="flex-end" wrap="nowrap">
      <Button
        size="xs"
        variant="light"
        onClick={(event) => {
          event.stopPropagation();
          notifications.show({
            title: 'Row Button Clicked',
            message: `Inspecting ${customer.name} (row selection unchanged)`,
          });
        }}
      >
        Inspect
      </Button>
    </Group>
  );
}

const BASE_CUSTOMER_COLUMNS: DataGridColumnDef<Demo.Customer>[] = [
  {
    accessorKey: 'name',
    header: 'Customer',
    size: 210,
    filterFn: textFilterFn,
    cell: CustomerNameCell,
  },
  {
    id: 'country',
    accessorFn: (row) => row.country?.name ?? '',
    header: 'Country',
    size: 140,
    filterFn: textFilterFn,
  },
  {
    id: 'representative',
    accessorFn: (row) => row.representative?.name ?? '',
    header: 'Representative',
    size: 190,
    filterFn: textFilterFn,
    cell: CustomerRepresentativeCell,
  },
  {
    accessorKey: 'balance',
    header: 'Balance',
    size: 130,
    meta: { align: 'end' },
    cell: CustomerBalanceCell,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    size: 135,
    filterFn: selectFilterFn,
    cell: CustomerStatusCell,
  },
  {
    accessorKey: 'activity',
    header: 'Activity',
    size: 135,
    cell: CustomerActivityCell,
  },
];

const ENTERPRISE_CUSTOMER_COLUMNS: DataGridColumnDef<Demo.Customer>[] = [
  ...BASE_CUSTOMER_COLUMNS,
  {
    id: 'actions',
    header: 'Actions',
    size: 90,
    meta: { type: 'actions' },
    cell: EnterpriseCustomerActionsCell,
  },
];

const ROW_CLICK_CUSTOMER_COLUMNS: DataGridColumnDef<Demo.Customer>[] = [
  ...BASE_CUSTOMER_COLUMNS,
  {
    id: 'actions',
    header: 'Actions',
    size: 105,
    meta: { type: 'actions' },
    cell: InspectCustomerActionsCell,
  },
];

interface ServerEmptyStateProps {
  useThaiLabels: boolean;
  isFiltered: boolean;
  onClearFilters: () => void;
}

function ServerEmptyState({
  useThaiLabels,
  isFiltered,
  onClearFilters,
}: Readonly<ServerEmptyStateProps>) {
  return (
    <Stack align="center" gap={4} py="lg">
      <Text size="sm" fw={600}>
        {useThaiLabels ? 'ไม่พบข้อมูลที่ตรงเงื่อนไข' : 'No matching records'}
      </Text>
      <Text size="xs" c="dimmed">
        {useThaiLabels
          ? 'ลองปรับคำค้นหาหรือล้างตัวกรองแล้วลองใหม่อีกครั้ง'
          : 'Try adjusting your search or filter criteria.'}
      </Text>
      {isFiltered && (
        <Button size="xs" variant="light" mt="xs" onClick={onClearFilters}>
          {useThaiLabels ? 'ล้างตัวกรอง' : 'Clear filters'}
        </Button>
      )}
    </Stack>
  );
}

function EnterpriseClientGrid({ customers }: Readonly<{ customers: Demo.Customer[] }>) {
  const [gridSize, setGridSize] = useState<MantineSize>('sm');

  const store = useDataGrid({
    data: customers,
    columns: ENTERPRISE_CUSTOMER_COLUMNS,
    getRowId: getCustomerId,
    withSorting: true,
    withFiltering: true,
    withGlobalFilter: true,
    withFaceting: true,
    withColumnVisibility: true,
    withColumnResizing: true,
    withRowSelection: true,
    pageSize: 8,
    size: gridSize,
    onSizeChange: setGridSize,
  });

  const selectedCount = Object.values(store.rowSelection).filter(Boolean).length;

  return (
    <DataGrid
      store={store}
      striped
      highlightOnHover
      stickyHeader
      withColumnMenu
      tabularNums
      height={480}
    >
      <DataGrid.Toolbar>
        <DataGrid.GlobalFilter />
        <DataGrid.TextFilter column="name" />
        <DataGrid.SelectFilter column="status" data={STATUS_OPTIONS} />
        <DataGrid.ClearFilters />
        <Group gap="xs" ms="auto" wrap="wrap">
          <SegmentedControl
            size="xs"
            value={gridSize}
            onChange={(value) => setGridSize(value as MantineSize)}
            data={[
              { value: 'xs', label: 'Compact' },
              { value: 'sm', label: 'Normal' },
              { value: 'md', label: 'Comfortable' },
            ]}
          />
          <DataGrid.ColumnVisibilityToggle />
          <DataGrid.ExportButton fileName="benthic-customers" />
        </Group>
      </DataGrid.Toolbar>

      <DataGrid.SelectionBar>
        <Button
          size="xs"
          variant="light"
          color="teal"
          leftSection={<CheckCircle2 size={14} />}
          onClick={() => {
            notifications.show({
              title: 'Bulk Approved',
              message: `Approved ${selectedCount} customer(s).`,
              color: 'teal',
            });
            store.table.resetRowSelection();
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
              message: `Flagged ${selectedCount} customer(s).`,
              color: 'orange',
            });
          }}
        >
          Flag
        </Button>
      </DataGrid.SelectionBar>

      <DataGrid.Footer statusFormat="long" pageSizeOptions={[5, 8, 15, 25]} />
    </DataGrid>
  );
}

function RowClickSelectionGrid({ customers }: Readonly<{ customers: Demo.Customer[] }>) {
  const [clickSelectionMode, setClickSelectionMode] = useState<'multi' | 'single'>('multi');
  const [clickRowSelection, setClickRowSelection] = useState<RowSelectionState>({});

  const subset = useMemo(() => customers.slice(0, 18), [customers]);

  const handleClickModeChange = (value: string) => {
    setClickSelectionMode(value as 'multi' | 'single');
    setClickRowSelection({});
  };

  const store = useDataGrid({
    data: subset,
    columns: ROW_CLICK_CUSTOMER_COLUMNS,
    getRowId: getCustomerId,
    withSorting: true,
    withGlobalFilter: true,
    withRowSelection: true,
    enableMultiRowSelection: clickSelectionMode === 'multi',
    rowSelection: clickRowSelection,
    onRowSelectionChange: setClickRowSelection,
    pageSize: 6,
  });

  const clickSelectedCustomers = useMemo(() => {
    const selectedSet = new Set(
      Object.keys(clickRowSelection).filter((key) => Boolean(clickRowSelection[key]))
    );
    return subset.filter((customer, idx) => selectedSet.has(getCustomerId(customer, idx)));
  }, [subset, clickRowSelection]);

  return (
    <Stack gap="md">
      <Card padding="md" radius="md" withBorder>
        <Group justify="space-between" wrap="wrap" gap="sm">
          <Stack gap={2}>
            <Text size="sm" fw={600}>
              Click anywhere on a row to toggle selection
            </Text>
            <Text size="xs" c="dimmed">
              Powered by Mantine DataGrid <code>selectOnRowClick</code> and{' '}
              <code>enableMultiRowSelection</code> for switching between multi-select and
              single-select modes.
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

      <DataGrid store={store} highlightOnHover selectOnRowClick>
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
          <DataGrid.RowCount ms="auto" />
        </DataGrid.Toolbar>
        <DataGrid.Footer pageSizeOptions={[6, 12, 18]} />
      </DataGrid>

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
  );
}

function ServerSideAsyncGrid({ customers }: Readonly<{ customers: Demo.Customer[] }>) {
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
  const isServerFiltered = serverGlobalFilter.trim().length > 0 || serverColumnFilters.length > 0;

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

  const store = useDataGrid({
    data: serverRows,
    columns: BASE_CUSTOMER_COLUMNS,
    getRowId: getCustomerId,
    withSorting: true,
    withFiltering: true,
    withGlobalFilter: true,
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    rowCount: serverTotal,
    pagination: serverPagination,
    onPaginationChange: setServerPagination,
    sorting: serverSorting,
    onSortingChange: (updater) => {
      setServerSorting(updater);
      setServerPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    columnFilters: serverColumnFilters,
    onColumnFiltersChange: (updater) => {
      setServerColumnFilters(updater);
      setServerPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
    globalFilter: serverGlobalFilter,
    onGlobalFilterChange: (updater) => {
      setServerGlobalFilter(updater);
      setServerPagination((prev) => ({ ...prev, pageIndex: 0 }));
    },
  });

  const handleClearServerFilters = useCallback(() => {
    setServerGlobalFilter('');
    setServerColumnFilters([]);
    setServerPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, []);

  return (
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

      {serverError && (
        <Alert
          color="red"
          variant="light"
          title={useThaiLabels ? 'ไม่สามารถโหลดข้อมูลได้' : 'Unable to load data'}
          icon={<AlertCircle size={16} />}
        >
          <Group justify="space-between" align="center" gap="sm" wrap="wrap">
            <Text size="sm">{serverError}</Text>
            <Button
              size="xs"
              color="red"
              variant="light"
              leftSection={<RefreshCw size={13} />}
              onClick={triggerReload}
            >
              {useThaiLabels ? 'ลองใหม่' : 'Retry'}
            </Button>
          </Group>
        </Alert>
      )}

      <DataGrid
        store={store}
        highlightOnHover
        loading={serverLoading}
        loadingVariant="bar"
        labels={useThaiLabels ? THAI_LABELS : undefined}
        emptyState={
          <ServerEmptyState
            useThaiLabels={useThaiLabels}
            isFiltered={isServerFiltered}
            onClearFilters={handleClearServerFilters}
          />
        }
      >
        <DataGrid.Toolbar>
          <DataGrid.GlobalFilter />
          <DataGrid.TextFilter column="name" />
          <DataGrid.SelectFilter column="status" data={STATUS_OPTIONS} />
          <DataGrid.ClearFilters />
        </DataGrid.Toolbar>
        <DataGrid.Footer statusFormat="long" pageSizeOptions={[6, 10, 20]} />
      </DataGrid>
    </Stack>
  );
}

export default function DataGridDemoPage() {
  const [customers, setCustomers] = useState<Demo.Customer[]>([]);

  useEffect(() => {
    let active = true;
    void CustomerService.getCustomersMedium().then((data) => {
      if (active) setCustomers(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Stack gap="lg">
      <div>
        <Group gap="xs" align="center">
          <Title order={3}>Data Grid</Title>
          <Badge variant="light" size="sm">
            @mantine/data-grid v10
          </Badge>
        </Group>
        <Text size="sm" c="dimmed">
          Official @mantine/data-grid (TanStack Table v9) with client &amp; server modes,
          multi-sort, filter chips, column menu &amp; resizing, CSV/Excel/Print export, density,
          and select-on-row-click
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

        <Tabs.Panel value="enterprise">
          <EnterpriseClientGrid customers={customers} />
        </Tabs.Panel>

        <Tabs.Panel value="row-click">
          <RowClickSelectionGrid customers={customers} />
        </Tabs.Panel>

        <Tabs.Panel value="server-side">
          <ServerSideAsyncGrid customers={customers} />
        </Tabs.Panel>
      </Tabs>
    </Stack>
  );
}
