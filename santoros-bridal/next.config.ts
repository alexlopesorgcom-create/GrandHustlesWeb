import type { NextConfig } from 'next';

/**
 * La CSP es la garantía técnica de la demo: el navegador solo puede hablar con
 * este mismo dominio, así que ningún dato escrito aquí puede salir a terceros.
 */
const dev = process.env.NODE_ENV === 'development';
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  "form-action 'none'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "object-src 'none'",
].join('; ');

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Las fotografías ya se entregan optimizadas (AVIF y WebP por anchos) desde /public.
  images: { unoptimized: true },
  async redirects() {
    return [
      { source: '/', destination: '/es', permanent: false },
      // Sin idioma en la dirección, se asume español.
      { source: '/:ruta((?!(?:es|en)(?:/|$)|_next/|img/|icon|favicon|robots).+)', destination: '/es/:ruta', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        ],
      },
      {
        source: '/img/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
    ];
  },
};

export default config;
