import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { esIdioma, IDIOMAS, type Idioma } from './i18n.ts';
import { ruta, type Ruta } from './rutas.ts';

export interface ConIdioma {
  params: Promise<{ lang: string }>;
}
export const idiomaDe = async (params: Promise<{ lang: string }>): Promise<Idioma> => {
  const { lang } = await params;
  if (!esIdioma(lang)) notFound();
  return lang;
};

/** Título y versiones por idioma de una página. */
export const metadatos = (lang: Idioma, r: Ruta, title: string, description?: string, extra = ''): Metadata => ({
  title,
  description,
  alternates: { canonical: ruta(lang, r, extra), languages: Object.fromEntries(IDIOMAS.map((l) => [l, ruta(l, r, extra)])) },
});
