import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PadhAI — AI Study Workspace',
    short_name: 'PadhAI',
    description: 'Turn any document into an interactive study workspace with AI.',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafaf9',
    theme_color: '#f59e0b',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}