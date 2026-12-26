'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  flexRender,
  useTable,
  type Column,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';
import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Center,
  Checkbox,
  Group,
  LoadingOverlay,
  Menu,
  Pagination,
  Paper,
  Radio,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Columns3,
  Filter,
  Inbox,
  RefreshCw,
  RotateCcw,
  Rows3,
  Search,
  X,
} from 'lucide-react';
import {
  dataGridFeatures,
  type DataGridColumnDef,
  type DataGridDensity,
  type DataGridFeatures,
  type DataGridFilterOption,
  type DataGridLabels,
  type DataGridProps,
  type DataGridRow,
} from './types';

const DEFAULT_LABELS: DataGridLabels = {
  searchPlaceholder: 'Search...',
  clearSearch: 'Clear search',
  filtersButton: 'Filters',
  resetFilters: 'Reset',
  columnsButton: 'Columns',
  columnsMenuLabel: 'Toggle columns',
  densityButton: 'Density',
  densityMenuLabel: 'Row density',
  densityCompact: 'Compact',
  densityNormal: 'Normal',
  densityComfortable: 'Comfortable',
  selectAllRows: 'Select all visible rows',
  selectRow: 'Select row',
  selectedCount: (count) => `${count} selected`,
  clearSelection: 'Clear',
  actionsHeader: 'Actions',
  emptyTitle: 'No matching records',
  emptyDescription: 'Try adjusting your search or filter criteria.',
  errorTitle: 'Unable to load data',
  retryButton: 'Retry',
  rowsPerPage: 'Rows',
  showingRange: (from, to, total) => `Showing ${from}–${to} of ${total}`,
  noRowsSummary: 'Showing 0 of 0',
  filterInputPlaceholder: (columnLabel) => `Filter ${columnLabel}...`,
  filterSelectAll: 'All',
  sortBy: (columnLabel) => `Sort by ${columnLabel}`,
};

const DENSITY_SPACING: Record<
  DataGridDensity,
  { vertical: number | string; horizontal: string }
> = {
  compact: { vertical: 6, horizontal: 'xs' },
  normal: { vertical: 'sm', horizontal: 'sm' },
  comfortable: { vertical: 'md', horizontal: 'md' },
};

const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[contenteditable="true"]',
  '[data-no-row-click="true"]',
].join(',');

function isInteractiveEventTarget(
  target: EventTarget | null,
  boundary: HTMLElement | null
): boolean {
  if (!(target instanceof Element)) return false;
  let current: Element | null = target;
  while (current && current !== boundary) {
    if (current.matches(INTERACTIVE_SELECTOR)) {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

function getColumnLabel<TData extends RowData>(
  column: Column<DataGridFeatures, TData, unknown>
): string {
  const metaLabel = column.columnDef.meta?.headerLabel;
  if (metaLabel) return metaLabel;
  if (typeof column.columnDef.header === 'string') return column.columnDef.header;
  return column.id;
}

function normalizeFilterOptions(
  options?: Array<string | DataGridFilterOption>
): DataGridFilterOption[] {
  if (!options) return [];
  return options.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt));
}

function resolveUpdater<T>(updater: Updater<T>, previous: T): T {
  return typeof updater === 'function' ? (updater as (old: T) => T)(previous) : updater;
}

export function DataGrid<TData extends RowData>({
  data,
  columns,
  getRowId,

  // Search & Filtering
  enableGlobalFilter = true,
  globalFilter: controlledGlobalFilter,
  onGlobalFilterChange,
  searchDebounceMs = 250,
  enableColumnFilters = true,
  filterRowMode = 'toggle',
  initialShowFilters = false,
  columnFilters: controlledColumnFilters,
  onColumnFiltersChange,
  manualFiltering = false,

  // Sorting
  enableSorting = true,
  enableMultiSort = true,
  sorting: controlledSorting,
  onSortingChange,
  initialSorting = [],
  manualSorting = false,

  // Pagination
  enablePagination = true,
  pagination: controlledPagination,
  onPaginationChange,
  initialPageSize = 10,
  pageSizeOptions = [5, 10, 20, 50],
  manualPagination = false,
  rowCount,

  // Row Selection & Click
  selectionMode = 'none',
  enableRowSelection,
  rowSelection: controlledRowSelection,
  onRowSelectionChange,
  selectOnRowClick = false,
  onRowClick,

  // Column Visibility & Density
  enableColumnVisibility = true,
  columnVisibility: controlledColumnVisibility,
  onColumnVisibilityChange,
  initialColumnVisibility = {},
  enableDensityToggle = true,
  density: controlledDensity,
  defaultDensity = 'normal',
  onDensityChange,

  // Slots & Actions
  toolbarActions,
  bulkActions,
  rowActions,
  rowActionsWidth = 100,

  // States
  isLoading = false,
  error = null,
  onRetry,
  emptyState,

  // Appearance
  stickyHeader = false,
  maxHeight,
  minWidth = 640,
  striped = false,
  highlightOnHover = true,
  withTableBorder = false,
  withColumnBorders = false,
  withSurface = true,

  // Localization
  labels: customLabels,
}: DataGridProps<TData>) {
  const labels = useMemo<DataGridLabels>(
    () => ({ ...DEFAULT_LABELS, ...customLabels }),
    [customLabels]
  );

  // --- Uncontrolled internal states ---
  const [internalSorting, setInternalSorting] = useState<SortingState>(initialSorting);
  const [internalColumnFilters, setInternalColumnFilters] = useState<ColumnFiltersState>([]);
  const [internalGlobalFilter, setInternalGlobalFilter] = useState<string>('');
  const [internalPagination, setInternalPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: initialPageSize,
  });
  const [internalRowSelection, setInternalRowSelection] = useState<RowSelectionState>({});
  const [internalColumnVisibility, setInternalColumnVisibility] = useState<ColumnVisibilityState>(
    initialColumnVisibility
  );
  const [internalDensity, setInternalDensity] = useState<DataGridDensity>(defaultDensity);
  const [showFilters, setShowFilters] = useState<boolean>(initialShowFilters);

  const sorting = controlledSorting ?? internalSorting;
  const columnFilters = controlledColumnFilters ?? internalColumnFilters;
  const globalFilter = controlledGlobalFilter ?? internalGlobalFilter;
  const pagination = controlledPagination ?? internalPagination;
  const rowSelection = controlledRowSelection ?? internalRowSelection;
  const columnVisibility = controlledColumnVisibility ?? internalColumnVisibility;
  const density = controlledDensity ?? internalDensity;

  // --- Controlled / Uncontrolled updaters ---
  const handleSortingChange = useCallback(
    (updater: Updater<SortingState>) => {
      if (onSortingChange) {
        onSortingChange(updater);
      } else {
        setInternalSorting((prev) => resolveUpdater(updater, prev));
      }
    },
    [onSortingChange]
  );

  const handleColumnFiltersChange = useCallback(
    (updater: Updater<ColumnFiltersState>) => {
      if (onColumnFiltersChange) {
        onColumnFiltersChange(updater);
      } else {
        setInternalColumnFilters((prev) => resolveUpdater(updater, prev));
      }
    },
    [onColumnFiltersChange]
  );

  const handleGlobalFilterChange = useCallback(
    (updater: Updater<string>) => {
      if (onGlobalFilterChange) {
        onGlobalFilterChange(updater);
      } else {
        setInternalGlobalFilter((prev) => resolveUpdater(updater, prev));
      }
    },
    [onGlobalFilterChange]
  );

  const handlePaginationChange = useCallback(
    (updater: Updater<PaginationState>) => {
      if (onPaginationChange) {
        onPaginationChange(updater);
      } else {
        setInternalPagination((prev) => resolveUpdater(updater, prev));
      }
    },
    [onPaginationChange]
  );

  const handleRowSelectionChange = useCallback(
    (updater: Updater<RowSelectionState>) => {
      if (onRowSelectionChange) {
        onRowSelectionChange(updater);
      } else {
        setInternalRowSelection((prev) => resolveUpdater(updater, prev));
      }
    },
    [onRowSelectionChange]
  );

  const handleColumnVisibilityChange = useCallback(
    (updater: Updater<ColumnVisibilityState>) => {
      if (onColumnVisibilityChange) {
        onColumnVisibilityChange(updater);
      } else {
        setInternalColumnVisibility((prev) => resolveUpdater(updater, prev));
      }
    },
    [onColumnVisibilityChange]
  );

  const handleDensityChange = useCallback(
    (next: DataGridDensity) => {
      if (onDensityChange) {
        onDensityChange(next);
      } else {
        setInternalDensity(next);
      }
    },
    [onDensityChange]
  );

  // --- Debounced search input ---
  const [searchInput, setSearchInput] = useState<string>(globalFilter);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchInput(globalFilter);
  }, [globalFilter]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  const handleSearchInputChange = useCallback(
    (nextValue: string) => {
      setSearchInput(nextValue);
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      if (searchDebounceMs <= 0) {
        handleGlobalFilterChange(nextValue);
      } else {
        debounceTimerRef.current = setTimeout(() => {
          handleGlobalFilterChange(nextValue);
        }, searchDebounceMs);
      }
    },
    [handleGlobalFilterChange, searchDebounceMs]
  );

  const clearSearchImmediately = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setSearchInput('');
    handleGlobalFilterChange('');
  }, [handleGlobalFilterChange]);

  // --- Normalize columns (default exact match for select filterVariant) ---
  const normalizedColumns = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mapped: DataGridColumnDef<TData, any>[] = columns.map((col) => {
      if (col.meta?.filterVariant === 'select' && !col.filterFn) {
        return { ...col, filterFn: 'equalsString' };
      }
      return col;
    });
    return mapped;
  }, [columns]);

  const isSelectionEnabled = selectionMode !== 'none';
  const effectiveRowSelectionPredicate = useMemo(() => {
    if (!isSelectionEnabled) return false;
    return enableRowSelection ?? true;
  }, [isSelectionEnabled, enableRowSelection]);

  const effectiveManualPagination = manualPagination || !enablePagination;

  const table = useTable({
    features: dataGridFeatures,
    data,
    columns: normalizedColumns,
    getRowId,
    state: {
      sorting,
      columnFilters,
      globalFilter,
      pagination,
      rowSelection,
      columnVisibility,
    },
    onSortingChange: handleSortingChange,
    onColumnFiltersChange: handleColumnFiltersChange,
    onGlobalFilterChange: handleGlobalFilterChange,
    onPaginationChange: handlePaginationChange,
    onRowSelectionChange: handleRowSelectionChange,
    onColumnVisibilityChange: handleColumnVisibilityChange,

    enableSorting,
    enableMultiSort,
    enableColumnFilters,
    enableGlobalFilter,
    enableRowSelection: effectiveRowSelectionPredicate,
    enableMultiRowSelection: selectionMode === 'multi',

    manualSorting,
    manualFiltering,
    manualPagination: effectiveManualPagination,
    rowCount: manualPagination ? rowCount : undefined,
    autoResetPageIndex: !effectiveManualPagination,
  });

  // --- Derived state ---
  const visibleLeafColumns = table.getVisibleLeafColumns();
  const hasFilterableColumns = useMemo(
    () =>
      enableColumnFilters &&
      filterRowMode !== 'never' &&
      table.getAllLeafColumns().some((col) => Boolean(col.columnDef.meta?.filterVariant)),
    [enableColumnFilters, filterRowMode, table]
  );

  const isFilterRowVisible =
    hasFilterableColumns &&
    (filterRowMode === 'always' || (filterRowMode === 'toggle' && showFilters));

  const activeColumnFilterCount = columnFilters.filter(
    (f) => f.value !== undefined && f.value !== null && String(f.value).trim() !== ''
  ).length;
  const hasActiveFilters = activeColumnFilterCount > 0 || globalFilter.trim().length > 0;

  const resetAllFilters = useCallback(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setSearchInput('');
    handleGlobalFilterChange('');
    handleColumnFiltersChange([]);
  }, [handleColumnFiltersChange, handleGlobalFilterChange]);

  const selectedRowIds = useMemo(
    () => Object.keys(rowSelection).filter((key) => Boolean(rowSelection[key])),
    [rowSelection]
  );
  const selectedRows = useMemo(
    () => table.getSelectedRowModel().rows.map((row) => row.original),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [table, rowSelection, data]
  );
  const clearSelection = useCallback(() => {
    handleRowSelectionChange({});
  }, [handleRowSelectionChange]);

  const handleRowInteraction = useCallback(
    (event: React.MouseEvent<HTMLTableRowElement>, row: DataGridRow<TData>) => {
      if (!selectOnRowClick && !onRowClick) return;
      if (isInteractiveEventTarget(event.target, event.currentTarget)) return;

      const textSelection =
        typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
      if (textSelection && textSelection.length > 0) return;

      if (selectOnRowClick && isSelectionEnabled && row.getCanSelect()) {
        row.toggleSelected();
      }
      if (onRowClick) {
        onRowClick(row.original, row);
      }
    },
    [isSelectionEnabled, onRowClick, selectOnRowClick]
  );

  const rows = table.getRowModel().rows;
  const totalRowCount = manualPagination
    ? (rowCount ?? data.length)
    : table.getFilteredRowModel().rows.length;
  const totalPages = Math.max(1, table.getPageCount());
  const currentPage = pagination.pageIndex + 1;
  const rangeStart = totalRowCount === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1;
  const rangeEnd =
    totalRowCount === 0
      ? 0
      : Math.min(pagination.pageIndex * pagination.pageSize + rows.length, totalRowCount);

  const totalColSpan =
    visibleLeafColumns.length + (isSelectionEnabled ? 1 : 0) + (rowActions ? 1 : 0);

  const spacing = DENSITY_SPACING[density];

  const hideableColumns = table
    .getAllLeafColumns()
    .filter((col) => col.getCanHide() && col.columnDef.meta?.hideable !== false);

  const renderedToolbarActions =
    typeof toolbarActions === 'function' ? toolbarActions(table) : toolbarActions;

  const hasToolbar =
    Boolean(renderedToolbarActions) ||
    enableGlobalFilter ||
    (hasFilterableColumns && filterRowMode === 'toggle') ||
    hasActiveFilters ||
    (enableColumnVisibility && hideableColumns.length > 0) ||
    enableDensityToggle;

  const pageSizeSelectData = useMemo(() => {
    const sizes = Array.from(new Set([...pageSizeOptions, pagination.pageSize])).sort(
      (a, b) => a - b
    );
    return sizes.map((size) => ({ value: String(size), label: String(size) }));
  }, [pageSizeOptions, pagination.pageSize]);

  const allPageRowsSelected = table.getIsAllPageRowsSelected();
  const somePageRowsSelected = table.getIsSomePageRowsSelected() && !allPageRowsSelected;

  const tableElement = (
    <Table
      className="benthic-datagrid-table"
      data-density={density}
      stickyHeader={stickyHeader}
      striped={striped}
      highlightOnHover={highlightOnHover}
      withTableBorder={withTableBorder}
      withColumnBorders={withColumnBorders}
      verticalSpacing={spacing.vertical}
      horizontalSpacing={spacing.horizontal}
      miw={maxHeight ? minWidth : undefined}
    >
      <Table.Thead className="benthic-datagrid-thead">
        {table.getHeaderGroups().map((headerGroup) => (
          <Table.Tr key={headerGroup.id}>
            {isSelectionEnabled && (
              <Table.Th w={42} ta="center">
                {selectionMode === 'multi' && (
                  <Checkbox
                    aria-label={labels.selectAllRows}
                    checked={allPageRowsSelected}
                    indeterminate={somePageRowsSelected}
                    onChange={table.getToggleAllPageRowsSelectedHandler()}
                    size="sm"
                  />
                )}
              </Table.Th>
            )}

            {headerGroup.headers.map((header) => {
              const meta = header.column.columnDef.meta;
              const canSort = enableSorting && header.column.getCanSort();
              const sortDirection = header.column.getIsSorted();
              const sortIndex = header.column.getSortIndex();
              const columnLabel = getColumnLabel(header.column);
              const align = meta?.align ?? 'left';

              return (
                <Table.Th
                  key={header.id}
                  colSpan={header.colSpan}
                  w={meta?.width}
                  miw={meta?.minWidth}
                  ta={align}
                  aria-sort={
                    canSort
                      ? sortDirection === 'asc'
                        ? 'ascending'
                        : sortDirection === 'desc'
                          ? 'descending'
                          : 'none'
                      : undefined
                  }
                >
                  {header.isPlaceholder ? null : canSort ? (
                    <UnstyledButton
                      type="button"
                      className="benthic-datagrid-sort-btn"
                      data-align={align}
                      data-sorted={sortDirection ? 'true' : undefined}
                      aria-label={labels.sortBy(columnLabel)}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                      <span className="benthic-datagrid-sort-icon" aria-hidden="true">
                        {sortDirection === 'asc' ? (
                          <ArrowUp size={14} />
                        ) : sortDirection === 'desc' ? (
                          <ArrowDown size={14} />
                        ) : (
                          <ArrowUpDown size={13} />
                        )}
                      </span>
                      {sorting.length > 1 && sortIndex >= 0 && (
                        <Badge size="xs" variant="light" circle>
                          {sortIndex + 1}
                        </Badge>
                      )}
                    </UnstyledButton>
                  ) : (
                    flexRender(header.column.columnDef.header, header.getContext())
                  )}
                </Table.Th>
              );
            })}

            {rowActions && (
              <Table.Th w={rowActionsWidth} ta="right">
                {labels.actionsHeader}
              </Table.Th>
            )}
          </Table.Tr>
        ))}

        {isFilterRowVisible && (
          <Table.Tr className="benthic-datagrid-filter-row">
            {isSelectionEnabled && <Table.Th />}

            {visibleLeafColumns.map((column) => {
              const meta = column.columnDef.meta;
              const filterVariant = meta?.filterVariant;
              const columnLabel = getColumnLabel(column);
              const filterValue = (column.getFilterValue() as string | undefined) ?? '';

              if (!filterVariant || !column.getCanFilter()) {
                return <Table.Th key={`filter-${column.id}`} />;
              }

              if (filterVariant === 'select') {
                const options = normalizeFilterOptions(meta?.filterOptions);
                return (
                  <Table.Th key={`filter-${column.id}`}>
                    <Select
                      size="xs"
                      aria-label={
                        meta?.filterPlaceholder ?? labels.filterInputPlaceholder(columnLabel)
                      }
                      placeholder={meta?.filterPlaceholder ?? labels.filterSelectAll}
                      data={options}
                      value={filterValue || null}
                      onChange={(val) => column.setFilterValue(val ?? undefined)}
                      clearable
                    />
                  </Table.Th>
                );
              }

              return (
                <Table.Th key={`filter-${column.id}`}>
                  <TextInput
                    size="xs"
                    aria-label={
                      meta?.filterPlaceholder ?? labels.filterInputPlaceholder(columnLabel)
                    }
                    placeholder={
                      meta?.filterPlaceholder ?? labels.filterInputPlaceholder(columnLabel)
                    }
                    value={filterValue}
                    onChange={(event) =>
                      column.setFilterValue(event.currentTarget.value || undefined)
                    }
                    rightSection={
                      filterValue ? (
                        <ActionIcon
                          size="xs"
                          variant="subtle"
                          color="gray"
                          aria-label={labels.clearSearch}
                          onClick={() => column.setFilterValue(undefined)}
                        >
                          <X size={12} />
                        </ActionIcon>
                      ) : undefined
                    }
                  />
                </Table.Th>
              );
            })}

            {rowActions && <Table.Th />}
          </Table.Tr>
        )}
      </Table.Thead>

      <Table.Tbody>
        {rows.length === 0 ? (
          <Table.Tr>
            <Table.Td colSpan={Math.max(1, totalColSpan)}>
              {emptyState ?? (
                <Center py="xl">
                  <Stack align="center" gap={6}>
                    <Inbox size={28} strokeWidth={1.5} className="benthic-datagrid-empty-icon" />
                    <Text size="sm" fw={600}>
                      {labels.emptyTitle}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {labels.emptyDescription}
                    </Text>
                    {hasActiveFilters && (
                      <Button
                        size="xs"
                        variant="light"
                        mt={4}
                        leftSection={<RotateCcw size={13} />}
                        onClick={resetAllFilters}
                      >
                        {labels.resetFilters}
                      </Button>
                    )}
                  </Stack>
                </Center>
              )}
            </Table.Td>
          </Table.Tr>
        ) : (
          rows.map((row) => {
            const isSelected = row.getIsSelected();
            const canSelect = isSelectionEnabled && row.getCanSelect();
            const isClickable = Boolean((selectOnRowClick && canSelect) || onRowClick);

            return (
              <Table.Tr
                key={row.id}
                className="benthic-datagrid-row"
                data-selected={isSelected ? 'true' : undefined}
                data-clickable={isClickable ? 'true' : undefined}
                aria-selected={isSelectionEnabled ? isSelected : undefined}
                onClick={isClickable ? (event) => handleRowInteraction(event, row) : undefined}
              >
                {isSelectionEnabled && (
                  <Table.Td ta="center">
                    {selectionMode === 'multi' ? (
                      <Checkbox
                        aria-label={`${labels.selectRow} ${row.id}`}
                        checked={isSelected}
                        disabled={!canSelect}
                        onChange={row.getToggleSelectedHandler()}
                        size="sm"
                      />
                    ) : (
                      <Radio
                        aria-label={`${labels.selectRow} ${row.id}`}
                        checked={isSelected}
                        disabled={!canSelect}
                        onChange={() => row.toggleSelected(true)}
                        onClick={(event) => {
                          if (isSelected && canSelect) {
                            event.preventDefault();
                            row.toggleSelected(false);
                          }
                        }}
                        size="sm"
                      />
                    )}
                  </Table.Td>
                )}

                {row.getVisibleCells().map((cell) => {
                  const align = cell.column.columnDef.meta?.align ?? 'left';
                  return (
                    <Table.Td key={cell.id} ta={align}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </Table.Td>
                  );
                })}

                {rowActions && (
                  <Table.Td ta="right">
                    <Group gap={4} justify="flex-end" wrap="nowrap">
                      {rowActions(row.original, row)}
                    </Group>
                  </Table.Td>
                )}
              </Table.Tr>
            );
          })
        )}
      </Table.Tbody>
    </Table>
  );

  const content = (
    <Stack gap="md" className="benthic-datagrid">
      {hasToolbar && (
        <Group justify="space-between" gap="sm" wrap="wrap" className="benthic-datagrid-toolbar">
          <Group gap="sm" wrap="wrap">
            {renderedToolbarActions}
            {enableGlobalFilter && (
              <TextInput
                size="sm"
                w={260}
                placeholder={labels.searchPlaceholder}
                aria-label={labels.searchPlaceholder}
                leftSection={<Search size={15} />}
                value={searchInput}
                onChange={(event) => handleSearchInputChange(event.currentTarget.value)}
                rightSection={
                  searchInput ? (
                    <ActionIcon
                      size="sm"
                      variant="subtle"
                      color="gray"
                      aria-label={labels.clearSearch}
                      onClick={clearSearchImmediately}
                    >
                      <X size={14} />
                    </ActionIcon>
                  ) : undefined
                }
              />
            )}
          </Group>

          <Group gap="xs" wrap="wrap">
            {hasFilterableColumns && filterRowMode === 'toggle' && (
              <Button
                size="xs"
                variant={showFilters || activeColumnFilterCount > 0 ? 'light' : 'default'}
                leftSection={<Filter size={14} />}
                rightSection={
                  activeColumnFilterCount > 0 ? (
                    <Badge size="xs" variant="filled" circle>
                      {activeColumnFilterCount}
                    </Badge>
                  ) : undefined
                }
                onClick={() => setShowFilters((prev) => !prev)}
                aria-expanded={showFilters}
              >
                {labels.filtersButton}
              </Button>
            )}

            {hasActiveFilters && (
              <Button
                size="xs"
                variant="subtle"
                color="gray"
                leftSection={<RotateCcw size={14} />}
                onClick={resetAllFilters}
              >
                {labels.resetFilters}
              </Button>
            )}

            {enableColumnVisibility && hideableColumns.length > 0 && (
              <Menu position="bottom-end" shadow="md" width={210} closeOnItemClick={false}>
                <Menu.Target>
                  <Button size="xs" variant="default" leftSection={<Columns3 size={14} />}>
                    {labels.columnsButton}
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>{labels.columnsMenuLabel}</Menu.Label>
                  {hideableColumns.map((column) => (
                    <Menu.Item
                      key={column.id}
                      onClick={() => column.toggleVisibility()}
                      leftSection={
                        <Checkbox
                          checked={column.getIsVisible()}
                          onChange={() => {}}
                          size="xs"
                          tabIndex={-1}
                          aria-hidden="true"
                        />
                      }
                    >
                      {getColumnLabel(column)}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
            )}

            {enableDensityToggle && (
              <Menu position="bottom-end" shadow="md" width={160}>
                <Menu.Target>
                  <Tooltip label={labels.densityButton} openDelay={300}>
                    <ActionIcon
                      variant="default"
                      size="input-xs"
                      aria-label={labels.densityButton}
                    >
                      <Rows3 size={14} />
                    </ActionIcon>
                  </Tooltip>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>{labels.densityMenuLabel}</Menu.Label>
                  {(
                    [
                      { value: 'compact', label: labels.densityCompact },
                      { value: 'normal', label: labels.densityNormal },
                      { value: 'comfortable', label: labels.densityComfortable },
                    ] as const
                  ).map((item) => (
                    <Menu.Item
                      key={item.value}
                      onClick={() => handleDensityChange(item.value)}
                      fw={density === item.value ? 600 : 400}
                      c={
                        density === item.value ? 'var(--mantine-primary-color-filled)' : undefined
                      }
                    >
                      {item.label}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
            )}
          </Group>
        </Group>
      )}

      {isSelectionEnabled && selectedRowIds.length > 0 && (
        <Group
          justify="space-between"
          gap="sm"
          wrap="wrap"
          className="benthic-datagrid-selection-bar"
          role="region"
          aria-live="polite"
        >
          <Group gap="xs">
            <Badge variant="filled" size="md">
              {labels.selectedCount(selectedRowIds.length)}
            </Badge>
            <Button size="xs" variant="subtle" onClick={clearSelection}>
              {labels.clearSelection}
            </Button>
          </Group>

          {bulkActions && (
            <Group gap="xs" wrap="wrap">
              {bulkActions({
                selectedRows,
                selectedRowIds,
                clearSelection,
                table,
              })}
            </Group>
          )}
        </Group>
      )}

      {error && (
        <Alert
          color="red"
          variant="light"
          title={labels.errorTitle}
          icon={<AlertCircle size={16} />}
        >
          <Group justify="space-between" align="center" gap="sm" wrap="wrap">
            <Text size="sm">{error}</Text>
            {onRetry && (
              <Button
                size="xs"
                color="red"
                variant="light"
                leftSection={<RefreshCw size={13} />}
                onClick={onRetry}
              >
                {labels.retryButton}
              </Button>
            )}
          </Group>
        </Alert>
      )}

      <Box pos="relative" className="benthic-datagrid-viewport">
        <LoadingOverlay
          visible={isLoading}
          zIndex={10}
          overlayProps={{ radius: 'sm', blur: 1 }}
        />

        {maxHeight ? (
          <Box className="benthic-datagrid-scroll" style={{ maxHeight }}>
            {tableElement}
          </Box>
        ) : (
          <Table.ScrollContainer minWidth={minWidth}>{tableElement}</Table.ScrollContainer>
        )}
      </Box>

      {enablePagination && (
        <Group
          justify="space-between"
          align="center"
          gap="sm"
          wrap="wrap"
          className="benthic-datagrid-footer"
        >
          <Group gap="sm" wrap="wrap">
            <Text size="xs" c="dimmed">
              {totalRowCount === 0
                ? labels.noRowsSummary
                : labels.showingRange(rangeStart, rangeEnd, totalRowCount)}
            </Text>

            <Group gap={6} wrap="nowrap">
              <Text size="xs" c="dimmed">
                {labels.rowsPerPage}
              </Text>
              <Select
                size="xs"
                w={74}
                aria-label={labels.rowsPerPage}
                data={pageSizeSelectData}
                value={String(pagination.pageSize)}
                onChange={(val) => {
                  const nextSize = Number(val);
                  if (!Number.isNaN(nextSize) && nextSize > 0) {
                    table.setPageSize(nextSize);
                    table.setPageIndex(0);
                  }
                }}
                allowDeselect={false}
              />
            </Group>
          </Group>

          <Pagination
            value={Math.min(currentPage, totalPages)}
            onChange={(nextPage) => table.setPageIndex(nextPage - 1)}
            total={totalPages}
            size="sm"
            withEdges={totalPages > 5}
          />
        </Group>
      )}
    </Stack>
  );

  if (!withSurface) {
    return content;
  }

  return (
    <Paper p="lg" radius="md" withBorder className="benthic-datagrid-surface">
      {content}
    </Paper>
  );
}
