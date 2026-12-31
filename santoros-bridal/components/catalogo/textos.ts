import type { Diccionario } from '@/content/es';
import { COLORES, type Color } from '@/lib/colores';
import type { Vestido, Vista } from '@/lib/catalogo';
import type { Idioma } from '@/lib/i18n';

/** Texto alternativo de una fotografía de la colección. */
export const altVestido = (v: Vestido, color: Color, vista: Vista, lang: Idioma, t: Diccionario) => {
  const c = COLORES[color][lang].toLowerCase();
  const que = t.ficha.vistas[vista].toLowerCase();
  return lang === 'es' ? `Vestido ${v.nombre} en ${c}, ${que}. ${v.linea.es}.` : `${v.nombre} gown in ${c}, ${que}. ${v.linea.en}.`;
};
