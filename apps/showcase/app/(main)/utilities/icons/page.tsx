'use client';

import React, { useMemo, useState } from 'react';
import {
  Card,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  Activity,
  AlertCircle,
  Anchor,
  Archive,
  Award,
  Bell,
  BookOpen,
  Box,
  Calendar,
  Camera,
  Check,
  Cloud,
  Code2,
  Compass,
  CreditCard,
  Database,
  Download,
  Eye,
  FileText,
  Filter,
  Flame,
  Folder,
  Globe,
  Heart,
  Home,
  Inbox,
  Key,
  Layers,
  Lock,
  Mail,
  MapPin,
  Menu,
  Moon,
  Palette,
  PieChart,
  Plus,
  Search,
  Send,
  Settings,
  Shield,
  ShoppingCart,
  Sliders,
  Sparkles,
  Star,
  Sun,
  Terminal,
  Trash2,
  Upload,
  User,
  Users,
  Waves,
  Zap,
} from 'lucide-react';

const ICON_CATALOG = [
  { name: 'Activity', icon: Activity },
  { name: 'AlertCircle', icon: AlertCircle },
  { name: 'Anchor', icon: Anchor },
  { name: 'Archive', icon: Archive },
  { name: 'Award', icon: Award },
  { name: 'Bell', icon: Bell },
  { name: 'BookOpen', icon: BookOpen },
  { name: 'Box', icon: Box },
  { name: 'Calendar', icon: Calendar },
  { name: 'Camera', icon: Camera },
  { name: 'Check', icon: Check },
  { name: 'Cloud', icon: Cloud },
  { name: 'Code2', icon: Code2 },
  { name: 'Compass', icon: Compass },
  { name: 'CreditCard', icon: CreditCard },
  { name: 'Database', icon: Database },
  { name: 'Download', icon: Download },
  { name: 'Eye', icon: Eye },
  { name: 'FileText', icon: FileText },
  { name: 'Filter', icon: Filter },
  { name: 'Flame', icon: Flame },
  { name: 'Folder', icon: Folder },
  { name: 'Globe', icon: Globe },
  { name: 'Heart', icon: Heart },
  { name: 'Home', icon: Home },
  { name: 'Inbox', icon: Inbox },
  { name: 'Key', icon: Key },
  { name: 'Layers', icon: Layers },
  { name: 'Lock', icon: Lock },
  { name: 'Mail', icon: Mail },
  { name: 'MapPin', icon: MapPin },
  { name: 'Menu', icon: Menu },
  { name: 'Moon', icon: Moon },
  { name: 'Palette', icon: Palette },
  { name: 'PieChart', icon: PieChart },
  { name: 'Plus', icon: Plus },
  { name: 'Search', icon: Search },
  { name: 'Send', icon: Send },
  { name: 'Settings', icon: Settings },
  { name: 'Shield', icon: Shield },
  { name: 'ShoppingCart', icon: ShoppingCart },
  { name: 'Sliders', icon: Sliders },
  { name: 'Sparkles', icon: Sparkles },
  { name: 'Star', icon: Star },
  { name: 'Sun', icon: Sun },
  { name: 'Terminal', icon: Terminal },
  { name: 'Trash2', icon: Trash2 },
  { name: 'Upload', icon: Upload },
  { name: 'User', icon: User },
  { name: 'Users', icon: Users },
  { name: 'Waves', icon: Waves },
  { name: 'Zap', icon: Zap },
];

export default function IconsPage() {
  const [query, setQuery] = useState('');
  const clipboard = useClipboard({ timeout: 1500 });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? ICON_CATALOG.filter((item) => item.name.toLowerCase().includes(q)) : ICON_CATALOG;
  }, [query]);

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Lucide Icons</Title>
        <Text size="sm" c="dimmed">
          Click any icon to copy its JSX snippet using @mantine/hooks useClipboard
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <TextInput
          placeholder="Search icons..."
          leftSection={<Search size={16} />}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          mb="lg"
        />

        <SimpleGrid cols={{ base: 2, sm: 4, md: 6, lg: 8 }} spacing="sm">
          {filtered.map(({ name, icon: IconComponent }) => (
            <UnstyledButton
              key={name}
              onClick={() => {
                const snippet = `<${name} size={18} />`;
                clipboard.copy(snippet);
                notifications.show({
                  title: 'Copied',
                  message: snippet,
                  color: 'teal',
                });
              }}
            >
              <Paper p="md" radius="md" withBorder className="transition-colors hover:border-primary">
                <Stack align="center" gap="xs">
                  <IconComponent size={22} />
                  <Text size="xs" c="dimmed" truncate w="100%" ta="center">
                    {name}
                  </Text>
                </Stack>
              </Paper>
            </UnstyledButton>
          ))}
        </SimpleGrid>
      </Card>
    </Stack>
  );
}
