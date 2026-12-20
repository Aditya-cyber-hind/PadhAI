import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Ignore Node.js built-ins when bundling for the browser
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        'node:fs': false,
        'node:fs/promises': false,
        https: false,
        'node:https': false,
        path: false,
        'node:path': false,
        os: false,
        'node:os': false,
        crypto: false,
        'node:crypto': false,
      };
    }
    return config;
  },
};

export default nextConfig;