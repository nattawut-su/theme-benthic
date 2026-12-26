'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { modals } from '@mantine/modals';
import { notifications } from '@mantine/notifications';
import { DataGrid, type DataGridColumnDef, type RowSelectionState } from '@nack/theme-benthic';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ProductService } from '@/demo/service/ProductService';
import type { Demo } from '@/types/demo';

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

export default function CrudPage() {
  const [products, setProducts] = useState<Demo.Product[]>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [dialogOpened, setDialogOpened] = useState(false);
  const [draft, setDraft] = useState<Demo.Product>(EMPTY_PRODUCT);

  useEffect(() => {
    let active = true;
    ProductService.getProducts().then((data) => {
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

  const confirmBulkDelete = useCallback((selectedIds: string[], clearSelection: () => void) => {
    const idSet = new Set(selectedIds);
    modals.openConfirmModal({
      title: 'Delete Selected Products',
      centered: true,
      children: <Text size="sm">Delete {selectedIds.length} selected product(s)?</Text>,
      labels: { confirm: 'Delete All', cancel: 'Cancel' },
      confirmProps: { color: 'red' },
      onConfirm: () => {
        setProducts((prev) => prev.filter((p) => !idSet.has(getProductId(p))));
        clearSelection();
        notifications.show({
          title: 'Deleted',
          message: 'Selected products removed.',
          color: 'red',
        });
      },
    });
  }, []);

  const columns = useMemo<DataGridColumnDef<Demo.Product>[]>(
    () => [
      {
        accessorKey: 'code',
        header: 'Code',
        meta: { width: 110, filterVariant: 'text', filterPlaceholder: 'Code...' },
        cell: ({ row }) => (
          <Text size="xs" ff="monospace">
            {row.original.code}
          </Text>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Name',
        meta: { minWidth: 200, filterVariant: 'text', filterPlaceholder: 'Filter name...' },
        cell: ({ row }) => (
          <Group gap="sm" wrap="nowrap">
            <img
              src={`/demo/images/product/${row.original.image}`}
              alt={row.original.name}
              className="size-9 rounded object-cover"
            />
            <Text size="sm" fw={500}>
              {row.original.name}
            </Text>
          </Group>
        ),
      },
      {
        accessorKey: 'price',
        header: 'Price',
        meta: { align: 'right', width: 100 },
        cell: ({ row }) => (
          <Text size="sm" ff="monospace">
            ${row.original.price ?? 0}
          </Text>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Category',
        meta: {
          width: 140,
          filterVariant: 'select',
          filterOptions: CATEGORY_OPTIONS,
          filterPlaceholder: 'All categories',
        },
      },
      {
        accessorKey: 'rating',
        header: 'Rating',
        meta: { width: 120 },
        cell: ({ row }) => <Rating value={row.original.rating ?? 4} readOnly size="xs" />,
      },
      {
        accessorKey: 'inventoryStatus',
        header: 'Status',
        meta: {
          width: 135,
          filterVariant: 'select',
          filterOptions: STATUS_OPTIONS,
          filterPlaceholder: 'All statuses',
        },
        cell: ({ row }) => (
          <Badge
            size="xs"
            variant="light"
            color={getInventoryStatusColor(row.original.inventoryStatus)}
          >
            {row.original.inventoryStatus}
          </Badge>
        ),
      },
    ],
    []
  );

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Manage Products (CRUD)</Title>
        <Text size="sm" c="dimmed">
          Full create, edit, bulk delete, and confirm dialogs powered by Benthic DataGrid +
          @mantine/modals + notifications
        </Text>
      </div>

      <DataGrid
        data={products}
        columns={columns}
        getRowId={getProductId}
        initialPageSize={10}
        pageSizeOptions={[5, 10, 20]}
        striped
        selectionMode="multi"
        selectOnRowClick
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        toolbarActions={
          <Button size="sm" leftSection={<Plus size={16} />} onClick={openNew}>
            New Product
          </Button>
        }
        bulkActions={({ selectedRowIds, clearSelection }) => (
          <Button
            size="xs"
            color="red"
            variant="light"
            leftSection={<Trash2 size={14} />}
            onClick={() => confirmBulkDelete(selectedRowIds, clearSelection)}
          >
            Delete ({selectedRowIds.length})
          </Button>
        )}
        rowActions={(product) => (
          <>
            <ActionIcon
              variant="light"
              onClick={() => openEdit(product)}
              aria-label={`Edit ${product.name}`}
            >
              <Pencil size={14} />
            </ActionIcon>
            <ActionIcon
              variant="light"
              color="red"
              onClick={() => confirmDelete(product)}
              aria-label={`Delete ${product.name}`}
            >
              <Trash2 size={14} />
            </ActionIcon>
          </>
        )}
        labels={{ searchPlaceholder: 'Search products...' }}
      />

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
  );
}
