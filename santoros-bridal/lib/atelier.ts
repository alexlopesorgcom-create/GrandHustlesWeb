import { COLORES, type Color } from './colores.ts';
import type { Idioma, Texto } from './i18n.ts';

/** Opciones del simulador. Cada una corresponde a una o más capas en /img/atelier. */
export const FALDAS = {
  tul: { es: 'Princesa de tul', en: 'Tulle ball gown', precio: 420 },
  volantes: { es: 'Volantes', en: 'Ruffles', precio: 480 },
  saten: { es: 'Satén con vuelo', en: 'Full satin', precio: 390 },
  linea: { es: 'Línea A', en: 'A-line', precio: 280 },
} satisfies Record<string, Texto & { precio: number }>;
export const ESCOTES = {
  corazon: { es: 'Corazón', en: 'Sweetheart', precio: 0 },
  recto: { es: 'Recto', en: 'Straight', precio: 0 },
  v: { es: 'En V con ilusión', en: 'V with illusion', precio: 60 },
} satisfies Record<string, Texto & { precio: number }>;
export const MANGAS = {
  ninguna: { es: 'Sin mangas', en: 'Strapless', precio: 0 },
  caidas: { es: 'Hombros caídos', en: 'Off the shoulder', precio: 90 },
  globo: { es: 'Globo de tul', en: 'Tulle puff', precio: 120 },
} satisfies Record<string, Texto & { precio: number }>;
export const BORDADOS = {
  liso: { es: 'Sin bordado', en: 'No embroidery', precio: 0 },
  floral: { es: 'Floral', en: 'Floral', precio: 260 },
  roleos: { es: 'Greca charra', en: 'Charro scrolls', precio: 320 },
  flores: { es: 'Flores 3D', en: '3D flowers', precio: 290 },
} satisfies Record<string, Texto & { precio: number }>;
export const HILOS = {
  perla: { es: 'Perla', en: 'Pearl', hex: '#fff6e6', metal: false },
  oro: { es: 'Oro', en: 'Gold', hex: '#d9ad63', metal: true },
  plata: { es: 'Plata', en: 'Silver', hex: '#ccd2dc', metal: true },
  cobre: { es: 'Oro rosa', en: 'Rose gold', hex: '#d99a80', metal: true },
} satisfies Record<string, Texto & { hex: string; metal: boolean }>;
export const EXTRAS = {
  brillo: { es: 'Destellos', en: 'Shimmer', precio: 110 },
  capa: { es: 'Capa de tul', en: 'Tulle cape', precio: 240 },
  mono: { es: 'Moño en la espalda', en: 'Bow at the back', precio: 80 },
  cinturon: { es: 'Cinturón metálico', en: 'Metallic belt', precio: 65 },
} satisfies Record<string, Texto & { precio: number }>;

export type Falda = keyof typeof FALDAS;
export type Escote = keyof typeof ESCOTES;
export type Manga = keyof typeof MANGAS;
export type Bordado = keyof typeof BORDADOS;
export type Hilo = keyof typeof HILOS;
export type Extra = keyof typeof EXTRAS;
export type Lado = 'f' | 'b';

export interface Diseno {
  falda: Falda;
  escote: Escote;
  manga: Manga;
  colorFalda: Color;
  colorCorpino: Color;
  bordado: Bordado;
  hilo: Hilo;
  extras: Record<Extra, boolean>;
}

export const DISENO_INICIAL: Diseno = {
  falda: 'tul', escote: 'corazon', manga: 'caidas', colorFalda: 'champan', colorCorpino: 'champan',
  bordado: 'floral', hilo: 'perla', extras: { brillo: true, capa: false, mono: false, cinturon: false },
};

const BASE = 860;
export const precioDiseno = (d: Diseno): number =>
  BASE + FALDAS[d.falda].precio + ESCOTES[d.escote].precio + MANGAS[d.manga].precio + BORDADOS[d.bordado].precio +
  (Object.keys(EXTRAS) as Extra[]).reduce((s, e) => s + (d.extras[e] ? EXTRAS[e].precio : 0), 0);

/** El diseño viaja en la dirección: se puede guardar o compartir sin servidor. */
export const aConsulta = (d: Diseno): string => {
  const q = new URLSearchParams({ f: d.falda, e: d.escote, m: d.manga, cf: d.colorFalda, cc: d.colorCorpino, b: d.bordado, cb: d.hilo });
  for (const e of Object.keys(EXTRAS) as Extra[]) if (d.extras[e]) q.set(e, '1');
  return q.toString();
};
const de = <T extends object>(o: T, v: string | null, d: keyof T): keyof T => (v && Object.hasOwn(o, v) ? (v as keyof T) : d);
export const deConsulta = (s: string): Diseno => {
  const q = new URLSearchParams(s);
  if (!q.has('f')) return DISENO_INICIAL;
  return {
    falda: de(FALDAS, q.get('f'), 'tul'), escote: de(ESCOTES, q.get('e'), 'corazon'), manga: de(MANGAS, q.get('m'), 'ninguna'),
    colorFalda: de(COLORES, q.get('cf'), 'champan'), colorCorpino: de(COLORES, q.get('cc'), 'champan'),
    bordado: de(BORDADOS, q.get('b'), 'liso'), hilo: de(HILOS, q.get('cb'), 'perla'),
    extras: { brillo: q.get('brillo') === '1', capa: q.get('capa') === '1', mono: q.get('mono') === '1', cinturon: q.get('cinturon') === '1' },
  };
};

/** Describe el diseño con palabras: sirve de texto alternativo del lienzo y de resumen. */
export const describe = (d: Diseno, lang: Idioma): string => {
  const min = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const en = lang === 'es' ? 'en' : 'in';
  const p = [`${FALDAS[d.falda][lang]} ${en} ${min(COLORES[d.colorFalda][lang])}`];
  p.push(d.colorCorpino === d.colorFalda
    ? (lang === 'es' ? `escote ${min(ESCOTES[d.escote].es)}` : `${min(ESCOTES[d.escote].en)} neckline`)
    : (lang === 'es' ? `escote ${min(ESCOTES[d.escote].es)} en ${min(COLORES[d.colorCorpino].es)}` : `${min(ESCOTES[d.escote].en)} neckline in ${min(COLORES[d.colorCorpino].en)}`));
  p.push(min(MANGAS[d.manga][lang]));
  if (d.bordado !== 'liso') {
    const b = d.falda === 'volantes' ? { es: 'ribete', en: 'trim' } : BORDADOS[d.bordado];
    p.push(lang === 'es' ? `${min(b.es)} en ${min(HILOS[d.hilo].es)}` : `${min(b.en)} in ${min(HILOS[d.hilo].en)}`);
  }
  for (const e of Object.keys(EXTRAS) as Extra[]) if (d.extras[e] && !(e === 'brillo' && d.falda === 'volantes')) p.push(min(EXTRAS[e][lang]));
  return p.join(', ');
};

/** Tono de tela al multiplicarse por la capa de luz (más claro que la muestra en telas translúcidas). */
export const TINTE: Record<Color, string> = {
  marfil: '#fbf3e4', champan: '#efd9b3', rosa: '#eebfb6', fucsia: '#b81d68', rojo: '#ae1120', vino: '#6f1124',
  lavanda: '#bba6e0', cielo: '#b4d0e2', noche: '#14275a', esmeralda: '#0a563f', dorado: '#cf9d49', negro: '#19161a',
};

export interface Capa {
  id: string;
  color?: string;
  /** Hilo metálico: el brillo también se tiñe. */
  metal?: boolean;
  /** Recorta esta capa con el alfa de otra. */
  mascara?: string;
  /** Solo suma luz (lentejuelas). */
  soloBrillo?: boolean;
}

/** Orden de dibujo, del fondo al frente, para cada lado. */
export const capas = (d: Diseno, lado: Lado): Capa[] => {
  const cf = TINTE[d.colorFalda], cc = TINTE[d.colorCorpino], hilo = HILOS[d.hilo];
  const L: Capa[] = [];
  const capa: Capa = { id: 'capa', color: cf };
  const mono: Capa = { id: 'mono', color: cf };
  if (d.extras.capa && lado === 'f') L.push(capa);
  if (d.extras.mono && lado === 'f') L.push(mono);
  // El maniquí cambia con el escote: lleva la sombra que le deja cada corpiño.
  L.push({ id: `form-${d.escote}` }, { id: `falda-${d.falda}`, color: cf });
  if (d.extras.brillo && d.falda !== 'volantes') L.push({ id: `brillo-${d.falda}`, soloBrillo: true });
  if (d.falda === 'volantes') {
    if (d.bordado !== 'liso') L.push({ id: 'ribete-volantes', color: hilo.hex, metal: hilo.metal });
  } else if (d.bordado === 'floral' || d.bordado === 'roleos') L.push({ id: `bajo-${d.bordado}-${d.falda}`, color: hilo.hex, metal: hilo.metal });
  else if (d.bordado === 'flores') L.push({ id: `flores-${d.falda}`, color: hilo.metal ? '#fff6e6' : hilo.hex });
  const c = `corpino-${d.escote}`;
  L.push({ id: c, color: cc });
  if (d.bordado !== 'liso') L.push({ id: 'encaje-corpino', color: hilo.hex, metal: hilo.metal, mascara: c });
  if (d.extras.brillo) L.push({ id: 'brillo-corpino', soloBrillo: true, mascara: c });
  if (d.extras.cinturon) L.push({ id: 'cinturon', color: hilo.metal ? hilo.hex : '#d9ad63', metal: true });
  if (lado === 'b' && !d.extras.mono) L.push({ id: 'lazada', color: cc });
  if (d.manga !== 'ninguna') L.push({ id: `mangas-${d.manga}`, color: cf });
  if (d.extras.mono && lado === 'b') L.push(mono);
  if (d.extras.capa && lado === 'b') L.push(capa);
  return L;
};
