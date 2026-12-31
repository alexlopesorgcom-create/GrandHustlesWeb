import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existenciaInicial, filtrar, TALLAS, vecinos, VESTIDOS, vestido } from '../../lib/catalogo.ts';
import { COLORES } from '../../lib/colores.ts';
import { aBusqueda, cuantos, disposicion, leerBusqueda, SIN_FILTROS, type Hueco } from '../../lib/filtros.ts';
import { sugerir, TABLA } from '../../lib/tallas.ts';

test('cada vestido tiene dirección propia, colores válidos y precio', () => {
  assert.equal(new Set(VESTIDOS.map((v) => v.slug)).size, VESTIDOS.length);
  for (const v of VESTIDOS) {
    assert.match(v.slug, /^[a-z]+$/);
    assert.ok(v.precio > 0);
    assert.ok(v.estilos.length > 0);
    for (const c of v.colores) assert.ok(c in COLORES, `${v.slug}: ${c}`);
  }
});

test('los filtros suman dentro del grupo y exigen entre grupos', () => {
  const r = filtrar(VESTIDOS, { colores: ['rojo', 'negro'], tallas: [], estilos: ['satin'] });
  assert.ok(r.length > 0);
  for (const v of r) {
    assert.ok(v.colores.includes('rojo') || v.colores.includes('negro'));
    assert.ok(v.estilos.includes('satin'));
  }
  assert.equal(filtrar(VESTIDOS, SIN_FILTROS).length, VESTIDOS.length);
});

test('filtrar por talla respeta las existencias cambiadas en el panel', () => {
  const f = { colores: [], tallas: [8 as const], estilos: [] };
  const antes = filtrar(VESTIDOS, f);
  assert.deepEqual(antes.map((v) => v.slug), VESTIDOS.filter((v) => existenciaInicial(v.slug, 8) > 0).map((v) => v.slug));
  assert.equal(filtrar(VESTIDOS, f, 'coleccion', () => 0).length, 0);
});

test('el orden por precio no altera la colección original', () => {
  const orden = VESTIDOS.map((v) => v.slug);
  const menor = filtrar(VESTIDOS, SIN_FILTROS, 'menor').map((v) => v.precio);
  assert.deepEqual(menor, [...menor].sort((a, b) => a - b));
  assert.deepEqual(filtrar(VESTIDOS, SIN_FILTROS, 'mayor').map((v) => v.precio), [...menor].reverse());
  assert.deepEqual(VESTIDOS.map((v) => v.slug), orden);
});

test('la búsqueda viaja en la dirección y descarta lo que no existe', () => {
  const b = { colores: ['vino' as const, 'negro' as const], tallas: [4 as const, 10 as const], estilos: ['charro' as const], orden: 'mayor' as const };
  assert.deepEqual(leerBusqueda(aBusqueda(b)), b);
  assert.equal(cuantos(b), 5);
  assert.deepEqual(leerBusqueda('color=turquesa,constructor&talla=3,abc&estilo=__proto__&orden=raro'), SIN_FILTROS);
});

/** Coloca las fichas como `grid-auto-flow: dense`: primero las que tienen fila, después el resto por orden. */
const colocar = (h: Hueco[]) => {
  const celdas: (number | undefined)[][] = [];
  const cabe = (f: number, c: number, col: number, alto: number) =>
    c + col <= 12 && Array.from({ length: alto }, (_, y) => Array.from({ length: col }, (_, x) => celdas[f + y]?.[c + x])).flat().every((x) => x === undefined);
  const pinta = (i: number, f: number, c: number, col: number, alto: number) => {
    for (let y = f; y < f + alto; y++) for (let x = c; x < c + col; x++) (celdas[y] ??= [])[x] = i;
  };
  h.forEach((x, i) => x.grande && pinta(i, x.fila! - 1, x.grande === 'der' ? 6 : 0, x.col, 2));
  h.forEach((x, i) => {
    if (x.grande) return;
    for (let f = 0; ; f++) for (let c = 0; c + x.col <= 12; c++) if (cabe(f, c, x.col, 1)) return pinta(i, f, c, x.col, 1);
  });
  return celdas;
};

test('la cuadrícula no deja huecos y la fotografía grande solo tiene al lado las pequeñas', () => {
  for (let n = 1; n <= 14; n++) {
    const h = disposicion(n), filas = colocar(h);
    assert.equal(h.length, n);
    for (const [f, fila] of filas.entries()) {
      const llena = Array.from({ length: 12 }, (_, x) => fila[x]).filter((x) => x !== undefined);
      assert.equal(llena.length, n === 1 ? 6 : 12, `${n} vestidos, fila ${f + 1}`);
      const fichas = [...new Set(llena)].map((i) => h[i]!);
      // Una ficha ancha junto a la grande duplicaría su altura y recortaría el vestido.
      if (fichas.some((x) => x.grande)) assert.deepEqual(fichas.filter((x) => !x.grande).map((x) => x.col), [3, 3], `${n} vestidos, fila ${f + 1}`);
    }
    assert.equal(h.filter((x) => !x.ancho).length % 2, 0, `${n} vestidos: en móvil van de dos en dos`);
    // La grande enseña sobre todo pared al asomar por abajo: nunca abre la página.
    assert.ok(filas[0]!.every((i) => !h[i!]!.grande), `${n} vestidos: la primera fila no lleva la grande`);
    if (n >= 3) assert.ok(new Set(filas[0]).size >= 3, `${n} vestidos: la primera fila enseña al menos tres`);
  }
});

test('los vecinos dan la vuelta a la colección', () => {
  const [antes, despues] = vecinos(VESTIDOS[0]!.slug);
  assert.equal(antes.slug, VESTIDOS.at(-1)!.slug);
  assert.equal(despues.slug, VESTIDOS[1]!.slug);
  assert.equal(vestido('no-existe'), undefined);
});

test('la guía de tallas sugiere la menor en la que caben las tres medidas', () => {
  for (const t of TALLAS) assert.equal(sugerir(TABLA[t]), t);
  assert.equal(sugerir([36.5, 32.5, 39.5]), 14, 'manda la medida más grande');
  assert.equal(sugerir([80, 60, 90]), null);
  assert.equal(sugerir([Number.NaN, 30, 40]), null);
});
