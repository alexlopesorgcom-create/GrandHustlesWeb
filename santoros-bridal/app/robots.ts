import type { MetadataRoute } from 'next';

/** Demostración comercial: no debe aparecer en buscadores. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
