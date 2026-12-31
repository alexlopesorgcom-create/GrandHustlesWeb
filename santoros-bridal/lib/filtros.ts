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
  /** En móvil ocupa todo el ancho. */
  ancho: boolean;
}
export const disposicion = (n: number): Hueco[] => {
  const r: Hueco[] = [];
  const grupos = Math.floor(n / 5);
  for (let g = 0; g < grupos; g++) {
    const der = g % 2 === 1;
    for (let i = 0; i < 5; i++) {
      const grande = der ? i === 4 : i === 0;
      r.push(grande ? { col: 6, grande: der ? 'der' : 'izq', ancho: true } : { col: 3, ancho: false });
    }
  }
  const resto = n - grupos * 5;
  const col = ({ 1: 6, 2: 6, 3: 4, 4: 3 } as const)[resto as 1 | 2 | 3 | 4];
  for (let i = 0; i < resto; i++) r.push({ col, ancho: resto % 2 === 1 && i === 0 });
  return r;
};
