'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Grid,
  Group,
  Menu,
  Progress,
  Stack,
  Table,
  Text,
  ThemeIcon,
  Title,
} from '@nack/theme-benthic';
import { LineChart } from '@nack/theme-benthic/charts';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Clock,
  DollarSign,
  Inbox,
  MapPin,
  MoreVertical,
  Search,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { ProductService } from '@/demo/service/ProductService';
import type { Demo } from '@/types/demo';

const salesOverviewData = [
  { month: 'Jan', revenue: 65, orders: 28 },
  { month: 'Feb', revenue: 59, orders: 48 },
  { month: 'Mar', revenue: 80, orders: 40 },
  { month: 'Apr', revenue: 81, orders: 19 },
  { month: 'May', revenue: 56, orders: 86 },
  { month: 'Jun', revenue: 55, orders: 27 },
  { month: 'Jul', revenue: 74, orders: 90 },
];

const bestSelling = [
  { name: 'Space T-Shirt', category: 'Clothing', percent: 50, color: 'orange' },
  { name: 'Portal Sticker', category: 'Accessories', percent: 16, color: 'cyan' },
  { name: 'Supernova Sticker', category: 'Accessories', percent: 67, color: 'pink' },
  { name: 'Wonders Notebook', category: 'Office', percent: 35, color: 'teal' },
  { name: 'Mat Black Case', category: 'Accessories', percent: 75, color: 'indigo' },
  { name: 'Robots T-Shirt', category: 'Clothing', percent: 40, color: 'benthic' },
];

export default function DashboardPage() {
  const [products, setProducts] = useState<Demo.Product[]>([]);

  useEffect(() => {
    ProductService.getProductsSmall().then((data) => setProducts(data.slice(0, 5)));
  }, []);

  const formatCurrency = (value?: number) =>
    (value ?? 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });

  const stats = [
    {
      title: 'Orders',
      value: '152',
      delta: '24 new',
      sub: 'since last visit',
      color: 'benthic',
      icon: <ShoppingCart size={20} />,
    },
    {
      title: 'Revenue',
      value: '$2,100',
      delta: '%52+',
      sub: 'since last week',
      color: 'orange',
      icon: <MapPin size={20} />,
    },
    {
      title: 'Customers',
      value: '28,441',
      delta: '520',
      sub: 'newly registered',
      color: 'teal',
      icon: <Inbox size={20} />,
    },
    {
      title: 'Comments',
      value: '152 Unread',
      delta: '85',
      sub: 'responded',
      color: 'indigo',
      icon: <Users size={20} />,
    },
  ];

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" wrap="wrap">
        <div>
          <Title order={3}>Benthic Dashboard</Title>
          <Text size="sm" c="dimmed">
            Powered by Mantine v10 alpha, @mantine/charts, and Tailwind CSS v4 layers
          </Text>
        </div>
        <Group gap="xs">
          <Button component={Link} href="/uikit/charts" variant="light" size="sm">
            Explore Charts
          </Button>
          <Button component={Link} href="/documentation" size="sm">
            Documentation
          </Button>
        </Group>
      </Group>

      <Grid gap="md">
        {stats.map((stat) => (
          <Grid.Col key={stat.title} span={{ base: 12, sm: 6, xl: 3 }}>
            <Card padding="lg" radius="md">
              <Group justify="space-between" align="flex-start">
                <div>
                  <Text size="sm" c="dimmed" fw={500}>
                    {stat.title}
                  </Text>
                  <Text size="xl" fw={700} mt={6}>
                    {stat.value}
                  </Text>
                </div>
                <ThemeIcon variant="light" color={stat.color} size={42} radius="md">
                  {stat.icon}
                </ThemeIcon>
              </Group>
              <Text size="xs" c="dimmed" mt="md">
                <Text component="span" fw={600} c="teal">
                  {stat.delta}
                </Text>{' '}
                {stat.sub}
              </Text>
            </Card>
          </Grid.Col>
        ))}

        <Grid.Col span={{ base: 12, xl: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Group justify="space-between" mb="md">
                <Title order={5}>Recent Sales</Title>
                <Badge variant="light">Top 5</Badge>
              </Group>
              <Table.ScrollContainer minWidth={420}>
                <Table striped highlightOnHover verticalSpacing="sm">
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Image</Table.Th>
                      <Table.Th>Name</Table.Th>
                      <Table.Th>Price</Table.Th>
                      <Table.Th ta="right">View</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {products.map((product) => (
                      <Table.Tr key={product.id ?? product.name}>
                        <Table.Td>
                          <img
                            src={`/demo/images/product/${product.image}`}
                            alt={product.name}
                            className="size-10 rounded object-cover shadow-xs"
                          />
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm" fw={500}>
                            {product.name}
                          </Text>
                        </Table.Td>
                        <Table.Td>{formatCurrency(product.price)}</Table.Td>
                        <Table.Td ta="right">
                          <ActionIcon variant="subtle" aria-label={`Inspect ${product.name}`}>
                            <Search size={16} />
                          </ActionIcon>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            </Card>

            <Card padding="lg" radius="md">
              <Group justify="space-between" mb="md">
                <Title order={5}>Best Selling Products</Title>
                <Menu position="bottom-end" shadow="sm">
                  <Menu.Target>
                    <ActionIcon variant="subtle" aria-label="Best selling options">
                      <MoreVertical size={16} />
                    </ActionIcon>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Item>Add New</Menu.Item>
                    <Menu.Item color="red">Remove</Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>

              <Stack gap="md">
                {bestSelling.map((item) => (
                  <Group key={item.name} justify="space-between" wrap="nowrap">
                    <div>
                      <Text size="sm" fw={500}>
                        {item.name}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {item.category}
                      </Text>
                    </div>
                    <Group gap="sm" wrap="nowrap" w={160}>
                      <Progress value={item.percent} color={item.color} size="sm" style={{ flex: 1 }} />
                      <Text size="xs" fw={600} c={item.color} w={34} ta="right">
                        %{item.percent}
                      </Text>
                    </Group>
                  </Group>
                ))}
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, xl: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Group justify="space-between" mb="md">
                <div>
                  <Title order={5}>Sales Overview</Title>
                  <Text size="xs" c="dimmed">
                    Native @mantine/charts LineChart with live theme sync
                  </Text>
                </div>
                <Badge variant="light" color="teal">
                  Live OKLCH
                </Badge>
              </Group>
              <LineChart
                h={280}
                data={salesOverviewData}
                dataKey="month"
                series={[
                  { name: 'revenue', label: 'Revenue ($k)', color: 'benthic.6' },
                  { name: 'orders', label: 'Orders', color: 'teal.6' },
                ]}
                curveType="monotone"
                withLegend
                gridAxis="xy"
              />
            </Card>

            <Card padding="lg" radius="md">
              <Group justify="space-between" mb="md">
                <Title order={5}>Notifications</Title>
                <Badge variant="outline" size="sm">
                  Today
                </Badge>
              </Group>

              <Stack gap="md">
                <Group align="flex-start" wrap="nowrap">
                  <ThemeIcon variant="light" color="benthic" radius="xl" size="lg">
                    <DollarSign size={16} />
                  </ThemeIcon>
                  <div>
                    <Text size="sm">
                      <Text component="span" fw={600}>
                        Richard Jones
                      </Text>{' '}
                      purchased a blue t-shirt for{' '}
                      <Text component="span" fw={600} c="benthic">
                        $79
                      </Text>
                    </Text>
                    <Group gap={4} mt={2}>
                      <Clock size={12} />
                      <Text size="xs" c="dimmed">
                        10 minutes ago
                      </Text>
                    </Group>
                  </div>
                </Group>

                <Group align="flex-start" wrap="nowrap">
                  <ThemeIcon variant="light" color="orange" radius="xl" size="lg">
                    <ArrowDown size={16} />
                  </ThemeIcon>
                  <div>
                    <Text size="sm">
                      Withdrawal request of{' '}
                      <Text component="span" fw={600}>
                        $2,500
                      </Text>{' '}
                      has been initiated.
                    </Text>
                    <Group gap={4} mt={2}>
                      <Clock size={12} />
                      <Text size="xs" c="dimmed">
                        1 hour ago
                      </Text>
                    </Group>
                  </div>
                </Group>

                <Group align="flex-start" wrap="nowrap">
                  <ThemeIcon variant="light" color="teal" radius="xl" size="lg">
                    <ArrowUp size={16} />
                  </ThemeIcon>
                  <div>
                    <Text size="sm">
                      <Text component="span" fw={600}>
                        Keyser Wick
                      </Text>{' '}
                      purchased a black jacket for{' '}
                      <Text component="span" fw={600} c="teal">
                        $59
                      </Text>
                    </Text>
                    <Group gap={4} mt={2}>
                      <Bell size={12} />
                      <Text size="xs" c="dimmed">
                        Yesterday
                      </Text>
                    </Group>
                  </div>
                </Group>
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
