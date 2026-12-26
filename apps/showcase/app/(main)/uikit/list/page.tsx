'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Grid,
  Group,
  Paper,
  Rating,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, LayoutGrid, List, Search, ShoppingCart } from 'lucide-react';
import { ProductService } from '@/demo/service/ProductService';
import type { Demo } from '@/types/demo';

const INVENTORY_STATUS_COLOR: Record<string, string> = {
  INSTOCK: 'teal',
  LOWSTOCK: 'orange',
};

function getInventoryStatusColor(status?: string): string {
  return (status && INVENTORY_STATUS_COLOR[status]) || 'red';
}

export default function ListDemoPage() {
  const [products, setProducts] = useState<Demo.Product[]>([]);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<string | null>('price-desc');

  const [orderList, setOrderList] = useState(['San Francisco', 'London', 'Paris', 'Istanbul', 'Berlin', 'Bangkok']);
  const [sourceCities, setSourceCities] = useState(['Tokyo', 'Seoul', 'Singapore', 'Sydney']);
  const [targetCities, setTargetCities] = useState(['Bangkok', 'Zurich']);

  useEffect(() => {
    void ProductService.getProducts().then((data) => setProducts(data.slice(0, 9)));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...products]
      .filter((p) => !q || p.name.toLowerCase().includes(q) || (p.category ?? '').toLowerCase().includes(q))
      .sort((a, b) => (sortBy === 'price-asc' ? (a.price ?? 0) - (b.price ?? 0) : (b.price ?? 0) - (a.price ?? 0)));
  }, [products, search, sortBy]);

  const moveOrder = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= orderList.length) return;
    const copy = [...orderList];
    [copy[idx], copy[next]] = [copy[next], copy[idx]];
    setOrderList(copy);
  };

  const moveToTarget = (city: string) => {
    setSourceCities((prev) => prev.filter((c) => c !== city));
    setTargetCities((prev) => [...prev, city]);
  };

  const moveToSource = (city: string) => {
    setTargetCities((prev) => prev.filter((c) => c !== city));
    setSourceCities((prev) => [...prev, city]);
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>DataView &amp; Lists</Title>
        <Text size="sm" c="dimmed">
          Grid/List switcher, reorderable list, and dual picklist built with Mantine v10
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Group justify="space-between" mb="md" wrap="wrap">
          <Group gap="sm">
            <Select
              value={sortBy}
              onChange={setSortBy}
              data={[
                { value: 'price-desc', label: 'Price: High to Low' },
                { value: 'price-asc', label: 'Price: Low to High' },
              ]}
              w={190}
            />
            <TextInput
              placeholder="Search products..."
              leftSection={<Search size={15} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              w={220}
            />
          </Group>

          <SegmentedControl
            value={view}
            onChange={(val) => setView(val as 'grid' | 'list')}
            data={[
              {
                value: 'grid',
                label: (
                  <Group gap={6} wrap="nowrap">
                    <LayoutGrid size={14} />
                    <span>Grid</span>
                  </Group>
                ),
              },
              {
                value: 'list',
                label: (
                  <Group gap={6} wrap="nowrap">
                    <List size={14} />
                    <span>List</span>
                  </Group>
                ),
              },
            ]}
          />
        </Group>

        {view === 'grid' ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {filtered.map((product) => (
              <Card key={product.id ?? product.name} padding="md" radius="md">
                <Group justify="space-between" mb="xs">
                  <Text size="xs" c="dimmed" fw={500}>
                    {product.category}
                  </Text>
                  <Badge
                    size="xs"
                    variant="light"
                    color={getInventoryStatusColor(product.inventoryStatus)}
                  >
                    {product.inventoryStatus}
                  </Badge>
                </Group>
                <div className="my-3 flex justify-center">
                  <img
                    src={`/demo/images/product/${product.image}`}
                    alt={product.name}
                    className="h-32 w-44 rounded-md object-cover shadow-xs"
                  />
                </div>
                <Text fw={600} ta="center">
                  {product.name}
                </Text>
                <Group justify="center" my="xs">
                  <Rating value={product.rating ?? 4} readOnly size="sm" />
                </Group>
                <Group justify="space-between" mt="sm">
                  <Text fw={700} size="lg">
                    ${product.price}
                  </Text>
                  <ActionIcon
                    variant="filled"
                    disabled={product.inventoryStatus === 'OUTOFSTOCK'}
                    aria-label={`Add ${product.name} to cart`}
                    onClick={() =>
                      notifications.show({
                        title: 'Added to Cart',
                        message: `${product.name} ($${product.price}) added.`,
                      })
                    }
                  >
                    <ShoppingCart size={16} />
                  </ActionIcon>
                </Group>
              </Card>
            ))}
          </SimpleGrid>
        ) : (
          <Stack gap="sm">
            {filtered.map((product) => (
              <Paper key={product.id ?? product.name} p="md" radius="md" withBorder>
                <Group justify="space-between" wrap="wrap">
                  <Group gap="md">
                    <img
                      src={`/demo/images/product/${product.image}`}
                      alt={product.name}
                      className="size-16 rounded object-cover"
                    />
                    <div>
                      <Text fw={600}>{product.name}</Text>
                      <Text size="xs" c="dimmed">
                        {product.description}
                      </Text>
                      <Rating value={product.rating ?? 4} readOnly size="xs" mt={4} />
                    </div>
                  </Group>
                  <Group gap="md">
                    <Badge variant="light">{product.inventoryStatus}</Badge>
                    <Text fw={700}>${product.price}</Text>
                    <Button
                      size="xs"
                      leftSection={<ShoppingCart size={14} />}
                      disabled={product.inventoryStatus === 'OUTOFSTOCK'}
                      onClick={() =>
                        notifications.show({
                          title: 'Added to Cart',
                          message: `${product.name} added to cart.`,
                        })
                      }
                    >
                      Add
                    </Button>
                  </Group>
                </Group>
              </Paper>
            ))}
          </Stack>
        )}
      </Card>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              OrderList
            </Title>
            <Stack gap="xs">
              {orderList.map((city, idx) => (
                <Paper key={city} p="xs" px="sm" radius="sm" withBorder>
                  <Group justify="space-between">
                    <Text size="sm" fw={500}>
                      {city}
                    </Text>
                    <Group gap={4}>
                      <ActionIcon
                        size="sm"
                        variant="subtle"
                        disabled={idx === 0}
                        onClick={() => moveOrder(idx, -1)}
                        aria-label={`Move ${city} up`}
                      >
                        <ArrowUp size={14} />
                      </ActionIcon>
                      <ActionIcon
                        size="sm"
                        variant="subtle"
                        disabled={idx === orderList.length - 1}
                        onClick={() => moveOrder(idx, 1)}
                        aria-label={`Move ${city} down`}
                      >
                        <ArrowDown size={14} />
                      </ActionIcon>
                    </Group>
                  </Group>
                </Paper>
              ))}
            </Stack>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 7 }}>
          <Card padding="lg" radius="md">
            <Title order={5} mb="md">
              PickList
            </Title>
            <Grid gap="sm">
              <Grid.Col span={6}>
                <Text size="xs" fw={700} tt="uppercase" c="dimmed" mb="xs">
                  Available ({sourceCities.length})
                </Text>
                <Stack gap="xs">
                  {sourceCities.map((city) => (
                    <Paper key={city} p="xs" px="sm" radius="sm" withBorder>
                      <Group justify="space-between">
                        <Text size="sm">{city}</Text>
                        <ActionIcon
                          size="sm"
                          variant="light"
                          onClick={() => moveToTarget(city)}
                          aria-label={`Move ${city} to selected`}
                        >
                          <ArrowRight size={14} />
                        </ActionIcon>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Grid.Col>
              <Grid.Col span={6}>
                <Text size="xs" fw={700} tt="uppercase" c="dimmed" mb="xs">
                  Selected ({targetCities.length})
                </Text>
                <Stack gap="xs">
                  {targetCities.map((city) => (
                    <Paper key={city} p="xs" px="sm" radius="sm" withBorder>
                      <Group justify="space-between">
                        <Text size="sm">{city}</Text>
                        <ActionIcon
                          size="sm"
                          variant="light"
                          color="gray"
                          onClick={() => moveToSource(city)}
                          aria-label={`Move ${city} back`}
                        >
                          <ArrowLeft size={14} />
                        </ActionIcon>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Grid.Col>
            </Grid>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
