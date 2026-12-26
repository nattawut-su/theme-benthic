import type React from 'react';
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludesSome,
  filterFn_equalsString,
  filterFn_inNumberRange,
  filterFn_includesString,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type Table,
} from '@tanstack/react-table';

export type DataGridDensity = 'compact' | 'normal' | 'comfortable';
export type DataGridSelectionMode = 'none' | 'single' | 'multi';
export type DataGridFilterRowMode = 'toggle' | 'always' | 'never';

export interface DataGridFilterOption {
  value: string;
  label: string;
}

export interface DataGridColumnMeta {
  /** Horizontal alignment for header and body cells */
  align?: 'left' | 'center' | 'right';
  /** Fixed or preferred column width */
  width?: number | string;
  /** Minimum column width */
  minWidth?: number | string;
  /** Per-column filter UI variant rendered in the filter row */
  filterVariant?: 'text' | 'select';
  /** Options used when filterVariant is 'select' */
  filterOptions?: Array<string | DataGridFilterOption>;
  /** Custom placeholder for the column filter input */
  filterPlaceholder?: string;
  /** Whether the column can be toggled in the Column Visibility menu (default: true) */
  hideable?: boolean;
  /** Human-readable label for column menus & aria labels when header is a custom render function */
  headerLabel?: string;
}

/** Stable tree-shakable TanStack Table v9 feature set for Benthic DataGrid */
export const dataGridFeatures = tableFeatures({
  columnMeta: metaHelper<DataGridColumnMeta>(),
  columnVisibilityFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
    arrIncludesSome: filterFn_arrIncludesSome,
    inNumberRange: filterFn_inNumberRange,
  },
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
});

export type DataGridFeatures = typeof dataGridFeatures;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataGridColumnDef<TData extends RowData, TValue = any> = ColumnDef<
  DataGridFeatures,
  TData,
  TValue
>;

export type DataGridRow<TData extends RowData> = Row<DataGridFeatures, TData>;
export type DataGridTable<TData extends RowData> = Table<DataGridFeatures, TData>;

/** Typed column helper bound to Benthic DataGrid features and column metadata */
export function createDataGridColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataGridFeatures, TData>();
}

export interface DataGridLabels {
  searchPlaceholder: string;
  clearSearch: string;
  filtersButton: string;
  resetFilters: string;
  columnsButton: string;
  columnsMenuLabel: string;
  densityButton: string;
  densityMenuLabel: string;
  densityCompact: string;
  densityNormal: string;
  densityComfortable: string;
  selectAllRows: string;
  selectRow: string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  actionsHeader: string;
  emptyTitle: string;
  emptyDescription: string;
  errorTitle: string;
  retryButton: string;
  rowsPerPage: string;
  showingRange: (from: number, to: number, total: number) => string;
  noRowsSummary: string;
  filterInputPlaceholder: (columnLabel: string) => string;
  filterSelectAll: string;
  sortBy: (columnLabel: string) => string;
}

export interface DataGridBulkActionsContext<TData extends RowData> {
  /** Selected row data available in the current table data */
  selectedRows: TData[];
  /** All selected row IDs (persists across pages when getRowId is provided) */
  selectedRowIds: string[];
  /** Clears the current selection */
  clearSelection: () => void;
  /** Underlying TanStack Table v9 instance */
  table: DataGridTable<TData>;
}

export interface DataGridProps<TData extends RowData> {
  /** Row data array (keep reference stable with state or useMemo) */
  data: TData[];
  /** TanStack Table v9 column definitions */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ReadonlyArray<DataGridColumnDef<TData, any>>;
  /** Stable unique row ID extractor (recommended for cross-page selection) */
  getRowId?: (originalRow: TData, index: number, parent?: DataGridRow<TData>) => string;

  // --- Search & Filtering ---
  enableGlobalFilter?: boolean;
  globalFilter?: string;
  onGlobalFilterChange?: OnChangeFn<string>;
  /** Debounce delay in ms for global search input (default: 250) */
  searchDebounceMs?: number;
  enableColumnFilters?: boolean;
  /** Controls how the per-column filter row is displayed (default: 'toggle') */
  filterRowMode?: DataGridFilterRowMode;
  /** Initial visibility of the filter row when filterRowMode is 'toggle' (default: false) */
  initialShowFilters?: boolean;
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  manualFiltering?: boolean;

  // --- Sorting ---
  enableSorting?: boolean;
  enableMultiSort?: boolean;
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  initialSorting?: SortingState;
  manualSorting?: boolean;

  // --- Pagination ---
  enablePagination?: boolean;
  pagination?: PaginationState;
  onPaginationChange?: OnChangeFn<PaginationState>;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  manualPagination?: boolean;
  /** Total row count for manualPagination / server-side mode */
  rowCount?: number;

  // --- Row Selection & Click ---
  /** Selection mode: 'none' | 'single' | 'multi' (default: 'none') */
  selectionMode?: DataGridSelectionMode;
  /** Optional predicate to enable/disable selection on specific rows */
  enableRowSelection?: boolean | ((row: DataGridRow<TData>) => boolean);
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  /** Toggle row selection when clicking on the row (automatically ignores interactive descendants) */
  selectOnRowClick?: boolean;
  /** Callback when a non-interactive area of a row is clicked */
  onRowClick?: (row: TData, rowModel: DataGridRow<TData>) => void;

  // --- Column Visibility & Density ---
  enableColumnVisibility?: boolean;
  columnVisibility?: ColumnVisibilityState;
  onColumnVisibilityChange?: OnChangeFn<ColumnVisibilityState>;
  initialColumnVisibility?: ColumnVisibilityState;
  enableDensityToggle?: boolean;
  density?: DataGridDensity;
  defaultDensity?: DataGridDensity;
  onDensityChange?: (density: DataGridDensity) => void;

  // --- Toolbar & Row Action Slots ---
  /** Custom controls rendered on the left side of the toolbar */
  toolbarActions?: React.ReactNode | ((table: DataGridTable<TData>) => React.ReactNode);
  /** Rendered inside the bulk selection bar when one or more rows are selected */
  bulkActions?: (context: DataGridBulkActionsContext<TData>) => React.ReactNode;
  /** Renders a trailing Actions column for each row */
  rowActions?: (row: TData, rowModel: DataGridRow<TData>) => React.ReactNode;
  /** Width of the trailing Actions column */
  rowActionsWidth?: number | string;

  // --- Async & Feedback States ---
  isLoading?: boolean;
  error?: React.ReactNode | string | null;
  onRetry?: () => void;
  emptyState?: React.ReactNode;

  // --- Table Layout & Appearance ---
  stickyHeader?: boolean;
  /** Max height of the table scroll area; enables vertical scrolling with sticky header */
  maxHeight?: number | string;
  /** Minimum table width before horizontal scrolling kicks in (default: 640) */
  minWidth?: number | string;
  striped?: boolean;
  highlightOnHover?: boolean;
  withTableBorder?: boolean;
  withColumnBorders?: boolean;
  /** Wrap the DataGrid inside a bordered Benthic surface container (default: true) */
  withSurface?: boolean;

  // --- Localization ---
  labels?: Partial<DataGridLabels>;
}
