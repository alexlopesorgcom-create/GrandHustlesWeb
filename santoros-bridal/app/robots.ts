import type { MetadataRoute } from 'next';

/**
 * Demostración comercial: no debe aparecer en buscadores. Lo pide la cabecera `X-Robots-Tag: noindex`,
 * y para que la lean hay que dejarles entrar. Así también funciona la vista previa al compartir el enlace.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' } };
}
