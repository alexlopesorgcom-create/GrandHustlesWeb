import type { Metadata, Viewport } from 'next';
import { Suspense, type ReactNode } from 'react';
import '../globals.css';
import { sans, serif } from '../fuentes';
import { Avisos } from '@/components/base/Avisos';
import { SincronizaConsulta } from '@/components/base/SincronizaConsulta';
import { Textos } from '@/components/base/Textos';
import { Cinta } from '@/components/marco/Cinta';
import { diccionario } from '@/lib/diccionarios';
import { IDIOMAS } from '@/lib/i18n';
import { idiomaDe, type ConIdioma } from '@/lib/pagina';

export const generateStaticParams = () => IDIOMAS.map((lang) => ({ lang }));

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#120e0b' };

/** Dirección que llevan los enlaces compartidos: la fija de la muestra y, si no hay, la de esta publicación. */
const DIRECCION = process.env.DIRECCION_PUBLICA ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

export async function generateMetadata({ params }: ConIdioma): Promise<Metadata> {
  const lang = await idiomaDe(params);
  const { meta } = diccionario(lang);
  return {
    metadataBase: new URL(DIRECCION),
    title: { default: meta.titulo, template: `%s | Santoro’s Bridal` },
    description: meta.descripcion,
    robots: { index: false, follow: false },
    authors: [{ name: 'SHINOVARE' }],
    // Al compartir un enlace, el título y la descripción son los de esa página.
    openGraph: { images: [{ url: '/img/og.jpg', width: 1200, height: 630 }], locale: lang === 'es' ? 'es_US' : 'en_US' },
  };
}

export default async function Raiz({ children, params }: ConIdioma & { children: ReactNode }) {
  const lang = await idiomaDe(params);
  const t = diccionario(lang);
  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable}`}>
      <body>
        <Textos lang={lang} t={t}>
          <a href="#contenido" className="salto">{t.nav.saltar}</a>
          <Cinta t={t} lang={lang} />
          {children}
          <Avisos />
          <Suspense><SincronizaConsulta /></Suspense>
        </Textos>
      </body>
    </html>
  );
}
