import { defineConfig } from 'tsup';

const sharedExternal = [
  '@nack/theme-benthic',
  'react',
  'react-dom',
  'react/jsx-runtime',
  'next',
  'next/navigation',
  'next/link',
  '@mantine/core',
  '@mantine/hooks',
  '@mantine/notifications',
  '@mantine/modals',
  '@mantine/spotlight',
  '@mantine/charts',
  '@tanstack/react-table',
  'recharts',
  'lucide-react',
];

export default defineConfig([
  {
    entry: ['src/index.ts', 'src/next.ts', 'src/charts.ts', 'src/hooks.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: false,
    external: sharedExternal,
    esbuildOptions(options) {
      options.banner = {
        js: '"use client";',
      };
    },
  },
  {
    entry: ['src/server.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: false,
    external: sharedExternal,
  },
]);
