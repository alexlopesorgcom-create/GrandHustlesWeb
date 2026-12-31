import { ESTILOS, TALLAS, type Estilo, type Filtros, type Orden, type Talla } from './catalogo.ts';
import { COLORES, type Color } from './colores.ts';

export interface Busqueda extends Filtros {
  orden: Orden;
}
export const SIN_FILTROS: Busqueda = { colores: [], tallas: [], estilos: [], orden: 'coleccion' };

const lista = (v: string | null) => (v ? v.split(',') : []);

/** Dirección -> filtros. Lo que no existe se ignora. */
export const leerBusqueda = (q: string): Busqueda => {
  const p = new URLSearchParams(q);
  const orden = p.get('orden');
  return {
    colores: lista(p.get('color')).filter((c): c is Color => Object.hasOwn(COLORES, c)),
    tallas: lista(p.get('talla')).map(Number).filter((t): t is Talla => (TALLAS as readonly number[]).includes(t)),
    estilos: lista(p.get('estilo')).filter((e): e is Estilo => Object.hasOwn(ESTILOS, e)),
    orden: orden === 'menor' || orden === 'mayor' ? orden : 'coleccion',
  };
};
export const aBusqueda = (b: Busqueda): string => {
  const p: string[] = [];
  if (b.colores.length) p.push(`color=${b.colores.join(',')}`);
  if (b.tallas.length) p.push(`talla=${b.tallas.join(',')}`);
  if (b.estilos.length) p.push(`estilo=${b.estilos.join(',')}`);
  if (b.orden !== 'coleccion') p.push(`orden=${b.orden}`);
  return p.join('&');
};
export const cuantos = (b: Busqueda) => b.colores.length + b.tallas.length + b.estilos.length;

/**
 * Ritmo de la cuadrícula: grupos de cinco con una fotografía grande que alterna de lado.
 * Lo que sobra al final se reparte para no dejar huecos.
 */
export interface Hueco {
  /** Columnas de doce en escritorio. */
  col: 3 | 4 | 6;
  /** Fotografía grande: a la izquierda o a la derecha del grupo. */
  grande?: 'izq' | 'der';
  /** Fila en la que empieza la grande. Reservarla deja a su lado las cuatro pequeñas, no las del final. */
  fila?: number;
  /** En móvil ocupa todo el ancho. */
  ancho: boolean;
}
const RESTO: Record<number, Hueco['col']> = { 1: 6, 2: 6, 3: 4, 4: 3, 6: 4 };

export const disposicion = (n: number): Hueco[] => {
  const r: Hueco[] = [];
  // Una sola de sobra quedaría suelta: el último grupo se reparte con ella en dos filas de tres.
  const grupos = Math.floor(n / 5) - (n > 5 && n % 5 === 1 ? 1 : 0);
  for (let g = 0; g < grupos; g++) {
    const der = g % 2 === 1;
    for (let i = 0; i < 5; i++) {
      const grande = der ? i === 4 : i === 0;
      r.push(grande ? { col: 6, grande: der ? 'der' : 'izq', fila: g * 2 + 1, ancho: true } : { col: 3, ancho: false });
    }
  }
  const resto = n - grupos * 5;
  for (let i = 0; i < resto; i++) r.push({ col: RESTO[resto]!, ancho: resto % 2 === 1 && i === 0 });
  return r;
};

/** `sizes` de la fotografía de cada hueco. La grande es más alta que 3:4: se dibuja más ancha de lo que se ve. */
export const tamanos = ({ col, grande, ancho }: Hueco) =>
  `(max-width: 1040px) ${ancho ? '92vw' : '46vw'}, ${grande ? '54vw' : col === 6 ? '46vw' : col === 4 ? '30vw' : '22vw'}`;
