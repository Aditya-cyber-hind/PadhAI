import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  webpack: (config, { isServer, webpack: webpackInstance }) => {
    if (!isServer) {
      // 1. Strip the `node:` prefix so fallbacks apply to node:fs, node:https, etc.
      config.plugins.push(
        new webpackInstance.NormalModuleReplacementPlugin(
          /^node:(.*)$/,
          (resource: any) => {
            resource.request = resource.request.replace(/^node:/, '');
          }
        )
      );

      // 2. Now the fallbacks will match the stripped names
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        https: false,
        path: false,
        os: false,
        crypto: false,
      };
    }
    return config;
  },
};

export default nextConfig;