'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Button,
  Group,
  Modal,
  NumberInput,
  Radio,
  Rating,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import {
  DataGrid,
  type DataGridColumnDef,
  type DataGridFeatures,
  selectFilterFn,
  useDataGrid,
} from '@mantine/data-grid';
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import type { CellContext, RowSelectionState } from '@tanstack/react-table';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ProductService } from '@/demo/service/ProductService';
import type { Demo } from '@/types/demo';

type ProductCellContext = CellContext<DataGridFeatures, Demo.Product, unknown>;

interface CrudActionsContextValue {
  onEdit: (product: Demo.Product) => void;
  onDelete: (product: Demo.Product) => void;
}

const CrudActionsContext = createContext<CrudActionsContextValue | null>(null);

const EMPTY_PRODUCT: Demo.Product = {
  id: '',
  name: '',
  image: 'bamboo-watch.jpg',
  description: '',
  category: 'Accessories',
  price: 0,
  quantity: 1,
  rating: 4,
  inventoryStatus: 'INSTOCK',
};

const CATEGORY_OPTIONS = ['Accessories', 'Clothing', 'Electronics', 'Fitness'];

const STATUS_OPTIONS = [
  { value: 'INSTOCK', label: 'In Stock' },
  { value: 'LOWSTOCK', label: 'Low Stock' },
  { value: 'OUTOFSTOCK', label: 'Out of Stock' },
];

const INVENTORY_STATUS_COLOR: Record<string, string> = {
  INSTOCK: 'teal',
  LOWSTOCK: 'orange',
};

function getInventoryStatusColor(status?: string): string {
  return (status && INVENTORY_STATUS_COLOR[status]) || 'red';
}

function getProductId(product: Demo.Product): string {
  return product.id || product.name;
}

function ProductCodeCell({ row }: Readonly<ProductCellContext>) {
  return (
    <Text size="xs" ff="monospace">
      {row.original.code}
    </Text>
  );
}

function ProductNameCell({ row }: Readonly<ProductCellContext>) {
  return (
    <Group gap="sm" wrap="nowrap">
      <img
        src={`/demo/images/product/${row.original.image}`}
        alt={row.original.name}
        className="size-9 rounded object-cover"
      />
      <Text size="sm" fw={500} truncate>
        {row.original.name}
      </Text>
    </Group>
  );
}

function ProductPriceCell({ row }: Readonly<ProductCellContext>) {
  return (
    <Text size="sm" ff="monospace">
      ${row.original.price ?? 0}
    </Text>
  );
}

function ProductRatingCell({ row }: Readonly<ProductCellContext>) {
  return <Rating value={row.original.rating ?? 4} readOnly size="xs" />;
}

function ProductStatusCell({ row }: Readonly<ProductCellContext>) {
  return (
    <Badge
      size="xs"
      variant="light"
      color={getInventoryStatusColor(row.original.inventoryStatus)}
    >
      {row.original.inventoryStatus}
    </Badge>
  );
}

function ProductActionsCell({ row }: Readonly<ProductCellContext>) {
  const actions = useContext(CrudActionsContext);
  const product = row.original;

  return (
    <Group gap={4} justify="flex-end" wrap="nowrap">
      <ActionIcon
        variant="light"
        onClick={(event) => {
          event.stopPropagation();
          actions?.onEdit(product);
        }}
        aria-label={`Edit ${product.name}`}
      >
        <Pencil size={14} />
      </ActionIcon>
      <ActionIcon
        variant="light"
        color="red"
        onClick={(event) => {
          event.stopPropagation();
          actions?.onDelete(product);
        }}
        aria-label={`Delete ${product.name}`}
      >
        <Trash2 size={14} />
      </ActionIcon>
    </Group>
  );
}

const PRODUCT_COLUMNS: DataGridColumnDef<Demo.Product>[] = [
  {
    accessorKey: 'code',
    header: 'Code',
    size: 110,
    cell: ProductCodeCell,
  },
  {
    accessorKey: 'name',
    header: 'Name',
    size: 230,
    cell: ProductNameCell,
  },
  {
    accessorKey: 'price',
    header: 'Price',
    size: 100,
    meta: { align: 'end' },
    cell: ProductPriceCell,
  },
  {
    accessorKey: 'category',
    header: 'Category',
    size: 140,
    filterFn: selectFilterFn,
  },
  {
    accessorKey: 'rating',
    header: 'Rating',
    size: 120,
    cell: ProductRatingCell,
  },
  {
    accessorKey: 'inventoryStatus',
    header: 'Status',
    size: 135,
    filterFn: selectFilterFn,
    cell: ProductStatusCell,
  },
  {
    id: 'actions',
    header: 'Actions',
    size: 92,
    meta: { type: 'actions' },
    cell: ProductActionsCell,
  },
];

export default function CrudPage() {
  const [products, setProducts] = useState<Demo.Product[]>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [dialogOpened, setDialogOpened] = useState(false);
  const [draft, setDraft] = useState<Demo.Product>(EMPTY_PRODUCT);

  useEffect(() => {
    let active = true;
    void ProductService.getProducts().then((data) => {
      if (active) setProducts(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const openNew = useCallback(() => {
    setDraft({ ...EMPTY_PRODUCT });
    setDialogOpened(true);
  }, []);

  const openEdit = useCallback((product: Demo.Product) => {
    setDraft({ ...product });
    setDialogOpened(true);
  }, []);

  const saveProduct = () => {
    if (!draft.name.trim()) {
      notifications.show({
        title: 'Validation Error',
        message: 'Product name is required.',
        color: 'red',
      });
      return;
    }

    if (draft.id) {
      setProducts((prev) => prev.map((p) => (p.id === draft.id ? draft : p)));
      notifications.show({ title: 'Updated', message: `${draft.name} updated.`, color: 'teal' });
    } else {
      const created: Demo.Product = {
        ...draft,
        id: `benthic-${Date.now()}`,
        code: `BN-${Math.floor(1000 + Math.random() * 9000)}`,
      };
      setProducts((prev) => [created, ...prev]);
      notifications.show({ title: 'Created', message: `${created.name} created.`, color: 'teal' });
    }
    setDialogOpened(false);
  };

  const confirmDelete = useCallback(
    (product: Demo.Product) =>
      modals.openConfirmModal({
        title: 'Delete Product',
        centered: true,
        children: (
          <Text size="sm">
            Are you sure you want to delete <strong>{product.name}</strong>?
          </Text>
        ),
        labels: { confirm: 'Delete', cancel: 'Cancel' },
        confirmProps: { color: 'red' },
        onConfirm: () => {
          const targetId = getProductId(product);
          setProducts((prev) => prev.filter((p) => getProductId(p) !== targetId));
          setRowSelection((prev) => {
            const next = { ...prev };
            delete next[targetId];
            return next;
          });
          notifications.show({
            title: 'Deleted',
            message: `${product.name} removed.`,
            color: 'red',
          });
        },
      }),
    []
  );

  const selectedIds = useMemo(
    () => Object.keys(rowSelection).filter((id) => Boolean(rowSelection[id])),
    [rowSelection]
  );

  const confirmBulkDelete = useCallback(() => {
    const idSet = new Set(selectedIds);
    modals.openConfirmModal({
      title: 'Delete Selected Products',
      centered: true,
      children: <Text size="sm">Delete {selectedIds.length} selected product(s)?</Text>,
      labels: { confirm: 'Delete All', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => {
        setProducts((prev) => prev.filter((p) => !idSet.has(getProductId(p))));
        setRowSelection({});
        notifications.show({
          title: 'Deleted',
          message: 'Selected products removed.',
          color: 'red',
        });
      },
    });
  }, [selectedIds]);

  const crudActionsValue = useMemo<CrudActionsContextValue>(
    () => ({ onEdit: openEdit, onDelete: confirmDelete }),
    [openEdit, confirmDelete]
  );

  const store = useDataGrid({
    data: products,
    columns: PRODUCT_COLUMNS,
    getRowId: getProductId,
    withSorting: true,
    withFiltering: true,
    withGlobalFilter: true,
    withFaceting: true,
    withColumnVisibility: true,
    withRowSelection: true,
    rowSelection,
    onRowSelectionChange: setRowSelection,
    pageSize: 10,
  });

  return (
    <CrudActionsContext value={crudActionsValue}>
      <Stack gap="lg">
        <div>
          <Title order={3}>Manage Products (CRUD)</Title>
          <Text size="sm" c="dimmed">
            Full create, edit, bulk delete, and confirm dialogs powered by @mantine/data-grid +
            @mantine/modals + notifications
          </Text>
        </div>

        <DataGrid
          store={store}
          striped
          highlightOnHover
          selectOnRowClick
          labels={{ globalFilterPlaceholder: 'Search products...' }}
        >
          <DataGrid.Toolbar>
            <Button size="xs" leftSection={<Plus size={14} />} onClick={openNew}>
              New Product
            </Button>
            <DataGrid.GlobalFilter />
            <DataGrid.SelectFilter column="category" data={CATEGORY_OPTIONS} />
            <DataGrid.SelectFilter column="inventoryStatus" data={STATUS_OPTIONS} />
            <DataGrid.ClearFilters />
            <Group gap="xs" ms="auto">
              <DataGrid.ColumnVisibilityToggle />
              <DataGrid.ExportButton fileName="benthic-products" />
            </Group>
          </DataGrid.Toolbar>

          <DataGrid.SelectionBar>
            <Button
              size="xs"
              color="red"
              variant="light"
              leftSection={<Trash2 size={14} />}
              onClick={confirmBulkDelete}
            >
              Delete ({selectedIds.length})
            </Button>
          </DataGrid.SelectionBar>

          <DataGrid.Footer statusFormat="long" pageSizeOptions={[5, 10, 20]} />
        </DataGrid>

        <Modal
          opened={dialogOpened}
          onClose={() => setDialogOpened(false)}
          title={draft.id ? 'Edit Product' : 'New Product'}
          centered
        >
          <Stack gap="sm">
            <TextInput
              label="Name"
              required
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.currentTarget.value })}
            />
            <Textarea
              label="Description"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.currentTarget.value })}
            />
            <Radio.Group
              label="Category"
              value={draft.category ?? 'Accessories'}
              onChange={(val) => setDraft({ ...draft, category: val })}
            >
              <Group mt="xs">
                {CATEGORY_OPTIONS.map((category) => (
                  <Radio key={category} value={category} label={category} />
                ))}
              </Group>
            </Radio.Group>
            <Group grow>
              <NumberInput
                label="Price"
                prefix="$"
                value={draft.price ?? 0}
                onChange={(val) => setDraft({ ...draft, price: Number(val) || 0 })}
              />
              <NumberInput
                label="Quantity"
                value={draft.quantity ?? 0}
                onChange={(val) => setDraft({ ...draft, quantity: Number(val) || 0 })}
              />
            </Group>
            <Group justify="flex-end" mt="md">
              <Button variant="default" onClick={() => setDialogOpened(false)}>
                Cancel
              </Button>
              <Button onClick={saveProduct}>Save</Button>
            </Group>
          </Stack>
        </Modal>
      </Stack>
    </CrudActionsContext>
  );
}
