import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {},
  transpilePackages: ['@moneybadger/ui'],
};

export default nextConfig;
