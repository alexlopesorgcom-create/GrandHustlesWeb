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
 * Ritmo de la cuadrícula. Abre una fila de cuatro, para ver varios vestidos al entrar; siguen grupos de
 * cinco con una fotografía grande que alterna de lado, y lo que sobra se reparte sin dejar huecos.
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
const COLUMNAS: Record<number, Hueco['col']> = { 1: 6, 2: 6, 3: 4, 4: 3 };
const enFila = (n: number): Omit<Hueco, 'ancho'>[] => Array.from({ length: n }, () => ({ col: COLUMNAS[n]! }));

const escritorio = (n: number): Omit<Hueco, 'ancho'>[] => {
  if (n <= 4) return enFila(n);
  // Una sola de sobra quedaría suelta: entonces la primera fila es de tres.
  const cabeza = (n - 4) % 5 === 1 ? 3 : 4;
  const r = enFila(cabeza);
  for (let g = 0; n - r.length >= 5; g++) {
    const der = g % 2 === 1;
    for (let i = 0; i < 5; i++) r.push(i === (der ? 4 : 0) ? { col: 6, grande: der ? 'der' : 'izq', fila: 2 + g * 2 } : { col: 3 });
  }
  return [...r, ...enFila(n - r.length)];
};

/** En móvil van de dos en dos: la primera y otra de cada cinco ocupan todo el ancho, sin dejar una suelta. */
const anchas = (n: number): Set<number> => {
  const grupos = Math.floor(n / 5) - (n > 5 && n % 5 === 1 ? 1 : 0);
  const r = new Set(Array.from({ length: grupos }, (_, g) => g * 5 + (g % 2 ? 4 : 0)));
  if ((n - grupos * 5) % 2) r.add(grupos * 5);
  return r;
};

export const disposicion = (n: number): Hueco[] => {
  const a = anchas(n);
  return escritorio(n).map((h, i) => ({ ...h, ancho: a.has(i) }));
};

/** `sizes` de la fotografía de cada hueco. La grande es más alta que 3:4: se dibuja más ancha de lo que se ve. */
export const tamanos = ({ col, grande, ancho }: Hueco) =>
  `(max-width: 900px) ${ancho ? '92vw' : '46vw'}, ${grande ? '54vw' : col === 6 ? '46vw' : col === 4 ? '30vw' : '22vw'}`;
