import type { Idioma } from './i18n.ts';

export const RUTAS = {
  inicio: '',
  vestidos: '/vestidos',
  atelier: '/atelier',
  eventos: '/eventos',
  paquetes: '/paquetes',
  citas: '/citas',
  favoritos: '/favoritos',
  bolsa: '/bolsa',
  checkout: '/checkout',
  panel: '/panel',
  prototipo: '/prototipo',
} as const;

export type Ruta = keyof typeof RUTAS;
export const ruta = (lang: Idioma, r: Ruta, extra = '') => `/${lang}${RUTAS[r]}${extra}`;

/** Cambia el prefijo de idioma y conserva el resto de la dirección. */
export const cambiaIdioma = (pathname: string, a: Idioma) => pathname.replace(/^\/(es|en)(?=\/|$)/, `/${a}`);
