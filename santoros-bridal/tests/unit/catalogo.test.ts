import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existenciaInicial, filtrar, TALLAS, vecinos, VESTIDOS, vestido } from '../../lib/catalogo.ts';
import { COLORES } from '../../lib/colores.ts';
import { aBusqueda, cuantos, disposicion, leerBusqueda, SIN_FILTROS } from '../../lib/filtros.ts';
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

test('la cuadrícula nunca deja huecos en escritorio', () => {
  for (let n = 1; n <= 14; n++) {
    const h = disposicion(n);
    assert.equal(h.length, n);
    // Cada grupo de cinco ocupa dos filas de doce: una grande de seis (alto doble) y cuatro de tres.
    const grupos = Math.floor(n / 5);
    for (let g = 0; g < grupos; g++) {
      const grupo = h.slice(g * 5, g * 5 + 5);
      assert.equal(grupo.filter((x) => x.grande).length, 1);
      assert.equal(grupo.reduce((s, x) => s + (x.grande ? x.col * 2 : x.col), 0), 24);
    }
    const resto = h.slice(grupos * 5);
    if (resto.length > 1) assert.equal(resto.reduce((s, x) => s + x.col, 0), 12);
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
