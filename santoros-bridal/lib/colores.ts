import type { Texto } from './i18n.ts';

export const COLORES = {
  marfil: { es: 'Marfil', en: 'Ivory', hex: '#efe6d6' },
  champan: { es: 'Champán', en: 'Champagne', hex: '#dcc29a' },
  rosa: { es: 'Rosa', en: 'Blush', hex: '#dfaea6' },
  fucsia: { es: 'Fucsia', en: 'Fuchsia', hex: '#b3226c' },
  rojo: { es: 'Rojo', en: 'Red', hex: '#a3142a' },
  vino: { es: 'Vino', en: 'Burgundy', hex: '#6b1226' },
  lavanda: { es: 'Lavanda', en: 'Lavender', hex: '#a893cf' },
  cielo: { es: 'Azul cielo', en: 'Sky blue', hex: '#a2c0d3' },
  noche: { es: 'Azul noche', en: 'Midnight blue', hex: '#182a55' },
  esmeralda: { es: 'Esmeralda', en: 'Emerald', hex: '#0f5a44' },
  dorado: { es: 'Dorado', en: 'Gold', hex: '#bd8f43' },
  negro: { es: 'Negro', en: 'Black', hex: '#1a1719' },
} satisfies Record<string, Texto & { hex: string }>;

export type Color = keyof typeof COLORES;
export const LISTA_COLORES = Object.keys(COLORES) as Color[];
