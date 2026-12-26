import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { BenthicProvider } from '@/layout/context/layoutcontext';
import {
  DataGrid,
  type DataGridColumnDef,
  type PaginationState,
  type SortingState,
} from '@/index';

interface SampleRow {
  id: string;
  name: string;
  department: string;
  status: 'qualified' | 'unqualified' | 'negotiation';
  score: number;
}

const SAMPLE_ROWS: SampleRow[] = [
  { id: 'r1', name: 'Alice Reef', department: 'Engineering', status: 'qualified', score: 92 },
  { id: 'r2', name: 'Bob Coral', department: 'Design', status: 'unqualified', score: 65 },
  { id: 'r3', name: 'Charlie Tide', department: 'Engineering', status: 'negotiation', score: 80 },
  { id: 'r4', name: 'Diana Kelp', department: 'Operations', status: 'qualified', score: 95 },
  { id: 'r5', name: 'Evan Trench', department: 'Design', status: 'negotiation', score: 70 },
  { id: 'r6', name: 'Fiona Abyss', department: 'Engineering', status: 'unqualified', score: 50 },
];

const COLUMNS: DataGridColumnDef<SampleRow>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    meta: { filterVariant: 'text', filterPlaceholder: 'Filter name...' },
  },
  {
    accessorKey: 'department',
    header: 'Department',
    meta: { filterVariant: 'text' },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    meta: {
      filterVariant: 'select',
      filterOptions: [
        { value: 'qualified', label: 'Qualified' },
        { value: 'unqualified', label: 'Unqualified' },
        { value: 'negotiation', label: 'Negotiation' },
      ],
    },
  },
  {
    accessorKey: 'score',
    header: 'Score',
    meta: { align: 'right' },
  },
];

function renderWithProvider(ui: React.ReactElement) {
  return render(<BenthicProvider>{ui}</BenthicProvider>);
}

describe('DataGrid', () => {
  it('renders rows with pagination summary and navigates between pages', () => {
    renderWithProvider(
      <DataGrid
        data={SAMPLE_ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        initialPageSize={2}
        pageSizeOptions={[2, 5, 10]}
      />
    );

    expect(screen.getByText('Alice Reef')).toBeInTheDocument();
    expect(screen.getByText('Bob Coral')).toBeInTheDocument();
    expect(screen.queryByText('Charlie Tide')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1–2 of 6')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText('Charlie Tide')).toBeInTheDocument();
    expect(screen.getByText('Diana Kelp')).toBeInTheDocument();
    expect(screen.getByText('Showing 3–4 of 6')).toBeInTheDocument();
  });

  it('filters globally and resets filters cleanly', () => {
    renderWithProvider(
      <DataGrid
        data={SAMPLE_ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        searchDebounceMs={0}
      />
    );

    const searchInput = screen.getByPlaceholderText('Search...');
    fireEvent.change(searchInput, { target: { value: 'Diana' } });

    expect(screen.getByText('Diana Kelp')).toBeInTheDocument();
    expect(screen.queryByText('Alice Reef')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Alice Reef')).toBeInTheDocument();
    expect(screen.getByText('Diana Kelp')).toBeInTheDocument();
  });

  it('toggles per-column filter row and applies exact match for select filters', () => {
    renderWithProvider(
      <DataGrid
        data={SAMPLE_ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        filterRowMode="toggle"
      />
    );

    expect(screen.queryByPlaceholderText('Filter name...')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Filters/i }));
    const nameFilter = screen.getByPlaceholderText('Filter name...');
    expect(nameFilter).toBeInTheDocument();

    fireEvent.change(nameFilter, { target: { value: 'Coral' } });
    expect(screen.getByText('Bob Coral')).toBeInTheDocument();
    expect(screen.queryByText('Alice Reef')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Alice Reef')).toBeInTheDocument();

    // Exact select match: "qualified" should not match "unqualified"
    const statusFilter = screen.getByRole('combobox', { name: 'Filter Status...' });
    fireEvent.click(statusFilter);
    fireEvent.click(screen.getByRole('option', { name: 'Qualified' }));

    expect(screen.getByText('Alice Reef')).toBeInTheDocument();
    expect(screen.getByText('Diana Kelp')).toBeInTheDocument();
    expect(screen.queryByText('Bob Coral')).not.toBeInTheDocument();
    expect(screen.queryByText('Fiona Abyss')).not.toBeInTheDocument();
  });

  it('sorts rows on column header click and supports multi-column shift-click sorting', () => {
    renderWithProvider(
      <DataGrid data={SAMPLE_ROWS} columns={COLUMNS} getRowId={(row) => row.id} />
    );

    const scoreSortBtn = screen.getByRole('button', { name: 'Sort by Score' });
    // Numeric columns default to descending first in TanStack Table
    fireEvent.click(scoreSortBtn);
    const bodyRowsDesc = screen.getAllByRole('row').slice(1);
    expect(within(bodyRowsDesc[0]).getByText('Diana Kelp')).toBeInTheDocument();

    fireEvent.click(scoreSortBtn);
    const bodyRowsAsc = screen.getAllByRole('row').slice(1);
    expect(within(bodyRowsAsc[0]).getByText('Fiona Abyss')).toBeInTheDocument();

    // Shift-click secondary sort
    const nameSortBtn = screen.getByRole('button', { name: 'Sort by Name' });
    fireEvent.click(nameSortBtn, { shiftKey: true });
    expect(scoreSortBtn.closest('th')).toHaveAttribute('aria-sort', 'ascending');
    expect(nameSortBtn.closest('th')).toHaveAttribute('aria-sort', 'ascending');
  });

  it('supports multi-select with selectOnRowClick, ignores clicks on row action buttons, and persists across pages', () => {
    const onRowEdit = vi.fn();
    const onBulkDelete = vi.fn();

    renderWithProvider(
      <DataGrid
        data={SAMPLE_ROWS}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        initialPageSize={2}
        selectionMode="multi"
        selectOnRowClick
        rowActions={(row) => (
          <button type="button" onClick={() => onRowEdit(row.id)}>
            Edit {row.id}
          </button>
        )}
        bulkActions={({ selectedRowIds, clearSelection }) => (
          <button
            type="button"
            onClick={() => {
              onBulkDelete(selectedRowIds);
              clearSelection();
            }}
          >
            Delete Selected
          </button>
        )}
      />
    );

    // Click row cell -> selects Alice
    fireEvent.click(screen.getByText('Alice Reef'));
    expect(screen.getByText('1 selected')).toBeInTheDocument();

    // Click action button inside Bob's row -> runs action without selecting Bob
    fireEvent.click(screen.getByRole('button', { name: 'Edit r2' }));
    expect(onRowEdit).toHaveBeenCalledWith('r2');
    expect(screen.getByText('1 selected')).toBeInTheDocument();

    // Move to page 2 and select Charlie -> selection persists across pages (r1 + r3)
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    fireEvent.click(screen.getByText('Charlie Tide'));
    expect(screen.getByText('2 selected')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Selected' }));
    expect(onBulkDelete).toHaveBeenCalledWith(['r1', 'r3']);
    expect(screen.queryByText('2 selected')).not.toBeInTheDocument();
  });

  it('supports single-row selection with selectOnRowClick and toggling off', () => {
    renderWithProvider(
      <DataGrid
        data={SAMPLE_ROWS.slice(0, 3)}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        selectionMode="single"
        selectOnRowClick
      />
    );

    const aliceRow = screen.getByText('Alice Reef').closest('tr');
    const bobRow = screen.getByText('Bob Coral').closest('tr');

    fireEvent.click(screen.getByText('Alice Reef'));
    expect(aliceRow).toHaveAttribute('data-selected', 'true');
    expect(bobRow).not.toHaveAttribute('data-selected');

    // Selecting Bob replaces Alice
    fireEvent.click(screen.getByText('Bob Coral'));
    expect(aliceRow).not.toHaveAttribute('data-selected');
    expect(bobRow).toHaveAttribute('data-selected', 'true');

    // Clicking Bob again deselects it
    fireEvent.click(screen.getByText('Bob Coral'));
    expect(bobRow).not.toHaveAttribute('data-selected');
  });

  it('toggles column visibility and row density', async () => {
    const { container } = renderWithProvider(
      <DataGrid
        data={SAMPLE_ROWS.slice(0, 2)}
        columns={COLUMNS}
        getRowId={(row) => row.id}
      />
    );

    // Toggle column visibility
    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    fireEvent.click(await screen.findByText('Department', { selector: 'div.mantine-Menu-itemLabel' }));
    expect(screen.queryByRole('button', { name: 'Sort by Department' })).not.toBeInTheDocument();

    // Toggle density
    fireEvent.click(screen.getByLabelText('Density'));
    fireEvent.click(await screen.findByText('Compact'));
    const table = container.querySelector('.benthic-datagrid-table');
    expect(table).toHaveAttribute('data-density', 'compact');
  });

  it('supports controlled server-side mode, error retry, and custom i18n labels', () => {
    const onRetry = vi.fn();

    function ServerControlledHarness() {
      const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 2 });
      const [sorting, setSorting] = useState<SortingState>([]);

      return (
        <DataGrid
          data={SAMPLE_ROWS.slice(0, 2)}
          columns={COLUMNS}
          getRowId={(row) => row.id}
          manualPagination
          manualSorting
          manualFiltering
          rowCount={20}
          pagination={pagination}
          onPaginationChange={setPagination}
          sorting={sorting}
          onSortingChange={setSorting}
          error="Network timeout"
          onRetry={onRetry}
          labels={{
            errorTitle: 'โหลดข้อมูลไม่สำเร็จ',
            retryButton: 'ลองใหม่',
            showingRange: (from, to, total) => `แสดง ${from}-${to} จาก ${total} รายการ`,
          }}
        />
      );
    }

    renderWithProvider(<ServerControlledHarness />);

    expect(screen.getByText('โหลดข้อมูลไม่สำเร็จ')).toBeInTheDocument();
    expect(screen.getByText('Network timeout')).toBeInTheDocument();
    expect(screen.getByText('แสดง 1-2 จาก 20 รายการ')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ลองใหม่' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
