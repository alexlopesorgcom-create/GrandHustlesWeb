export const IDIOMAS = ['es', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];
export type Texto = Record<Idioma, string>;

export const esIdioma = (v: string): v is Idioma => (IDIOMAS as readonly string[]).includes(v);

/** Sustituye {clave} en una frase del diccionario. */
export const con = (frase: string, datos: Record<string, string | number>): string =>
  frase.replace(/\{(\w+)\}/g, (_, k: string) => String(datos[k] ?? ''));

/** Español de Estados Unidos: mismo formato de moneda y de hora que usa la tienda. */
export const local = (lang: Idioma) => (lang === 'es' ? 'es-US' : 'en-US');

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const dinero = (n: number): string => usd.format(n);
/** Variación con signo: «+15 %» en español, «+15%» en inglés. */
export const porcentaje = (n: number, lang: Idioma): string => new Intl.NumberFormat(local(lang), { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' }).format(n);
