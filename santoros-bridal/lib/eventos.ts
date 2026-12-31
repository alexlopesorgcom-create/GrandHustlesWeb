import type { SalonId } from './paquetes.ts';

/** Escenas ilustrativas: cuatro salones y cinco momentos. */
interface Escena {
  base: string;
  anchos: readonly number[];
  ancho: number;
  alto: number;
}
const s = (id: string, ancho: number, alto: number): Escena => ({
  base: `/img/eventos/${id}`,
  anchos: [640, 1000, 1500, 1920, 2560].filter((w) => w <= ancho),
  ancho,
  alto,
});
export const ESCENAS = {
  arcos: s('arcos', 2560, 1600),
  patio: s('patio', 2560, 1600),
  jardin: s('jardin', 2560, 1600),
  negro: s('negro', 2560, 1600),
  entrada: s('entrada', 1200, 1500),
  vals: s('vals', 1500, 1500),
  mesa: s('mesa', 1920, 1200),
  corona: s('corona', 1600, 1000),
  pastel: s('pastel', 1200, 1500),
};
/** El primer salón, encuadrado para un teléfono: es la única escena que ocupa la pantalla entera. */
export const ARCOS_VERTICAL = { base: '/img/eventos/arcos-v', anchos: [540, 810, 1080] };
export type EscenaId = keyof typeof ESCENAS;
export const MOMENTOS = ['entrada', 'vals', 'mesa', 'corona', 'pastel'] as const satisfies EscenaId[];
export const AFORO: Record<SalonId, [number, number]> = { arcos: [80, 240], patio: [60, 160], jardin: [50, 140], negro: [100, 300] };
