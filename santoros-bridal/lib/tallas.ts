import { TALLAS, type Talla } from './catalogo.ts';

/** Tabla de ejemplo en pulgadas: busto, cintura y cadera para cada talla. No es la de ningún fabricante. */
export const TABLA: Record<Talla, [number, number, number]> = {
  0: [32.5, 24.5, 35.5], 2: [33.5, 25.5, 36.5], 4: [34.5, 26.5, 37.5], 6: [35.5, 27.5, 38.5], 8: [36.5, 28.5, 39.5],
  10: [37.5, 29.5, 40.5], 12: [39, 31, 42], 14: [40.5, 32.5, 43.5], 16: [42, 34, 45], 18: [44, 36, 47], 20: [46, 38, 49], 22: [48, 40, 51], 24: [50, 42, 53],
};
export type Medidas = [number, number, number];
export const CM = 2.54;

/** La talla más pequeña en la que caben las tres medidas. `null` si se sale de la tabla. */
export const sugerir = (m: Medidas): Talla | null => {
  if (m.some((x) => !Number.isFinite(x) || x < 15)) return null;
  // Media pulgada de holgura: un vestido se entalla, no se agranda.
  return TALLAS.find((t) => TABLA[t].every((tope, i) => m[i]! <= tope + 0.5)) ?? null;
};
