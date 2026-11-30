import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'KOSASIH — PiRC Super Intelligence Financial System',
    short_name: 'KOSASIH Pi',
    description: 'The Global Super Intelligence, Hyper-Intelligence & Autonomous Financial System for Pi Network.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#090B10',
    theme_color: '#D4AF37',
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
