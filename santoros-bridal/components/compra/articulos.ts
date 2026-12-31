import type { Diccionario } from '@/content/es';
import type { Articulo } from '@/lib/almacen';
import { vestido } from '@/lib/catalogo';

export const nombreArticulo = (a: Articulo, t: Diccionario) => (a.slug ? (vestido(a.slug)?.nombre ?? a.slug) : t.atelier.nombre);
