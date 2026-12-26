import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@nack/theme-benthic'],
  experimental: {
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@mantine/notifications',
      '@mantine/modals',
      '@mantine/spotlight',
      '@mantine/charts',
      '@mantine/data-grid',
    ],
  },
};

export default nextConfig;
