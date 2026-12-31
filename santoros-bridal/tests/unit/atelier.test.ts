import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { aConsulta, BORDADOS, capas, deConsulta, describe, DISENO_INICIAL, ESCOTES, EXTRAS, FALDAS, HILOS, MANGAS, precioDiseno, TINTE, type Diseno, type Lado } from '../../lib/atelier.ts';
import { VESTIDOS } from '../../lib/catalogo.ts';
import { LISTA_COLORES } from '../../lib/colores.ts';

const llaves = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
/** Todas las combinaciones de forma; el color no cambia las capas. */
function* todos(): Generator<Diseno> {
  for (const falda of llaves(FALDAS)) for (const escote of llaves(ESCOTES)) for (const manga of llaves(MANGAS)) for (const bordado of llaves(BORDADOS)) for (const hilo of llaves(HILOS))
    for (let b = 0; b < 16; b++)
      yield { falda, escote, manga, bordado, hilo, colorFalda: 'vino', colorCorpino: 'negro', extras: { brillo: !!(b & 1), capa: !!(b & 2), mono: !!(b & 4), cinturon: !!(b & 8) } };
}

test('el diseño viaja en la dirección sin perder nada', () => {
  let n = 0;
  for (const d of todos()) {
    assert.deepEqual(deConsulta(aConsulta(d)), d);
    n++;
  }
  assert.equal(n, 4 * 3 * 3 * 4 * 4 * 16);
});

test('una dirección manipulada vuelve a opciones válidas', () => {
  const d = deConsulta('f=cohete&e=__proto__&m=constructor&cf=<script>&b=nada&cb=0');
  assert.ok(d.falda in FALDAS && d.escote in ESCOTES && d.manga in MANGAS && d.bordado in BORDADOS && d.hilo in HILOS);
  assert.deepEqual(deConsulta(''), DISENO_INICIAL);
});

test('el precio de muestra suma las piezas elegidas', () => {
  const liso: Diseno = { ...DISENO_INICIAL, falda: 'linea', escote: 'recto', manga: 'ninguna', bordado: 'liso', extras: { brillo: false, capa: false, mono: false, cinturon: false } };
  assert.equal(precioDiseno({ ...liso, extras: { ...liso.extras, capa: true } }) - precioDiseno(liso), EXTRAS.capa.precio);
  assert.equal(precioDiseno({ ...liso, bordado: 'roleos' }) - precioDiseno(liso), BORDADOS.roleos.precio);
});

test('cada combinación se describe con palabras en los dos idiomas', () => {
  for (const d of todos()) for (const lang of ['es', 'en'] as const) assert.doesNotMatch(describe(d, lang), /undefined|NaN|, ,/);
});

test('todas las capas que puede pedir el simulador existen', () => {
  const pedidas = new Set<string>();
  for (const d of todos()) for (const lado of ['f', 'b'] as Lado[]) {
    pedidas.add(`${lado}-sombra-${d.falda}`);
    for (const c of capas(d, lado)) {
      if (c.id.startsWith('form')) pedidas.add(`${lado}-${c.id}`);
      else { if (!c.soloBrillo) pedidas.add(`${lado}-${c.id}-d`); pedidas.add(`${lado}-${c.id}-g`); }
      if (c.mascara) pedidas.add(`${lado}-${c.mascara}-g`);
    }
  }
  const faltan = [...pedidas].filter((n) => !existsSync(new URL(`../../public/img/atelier/${n}.webp`, import.meta.url)));
  assert.deepEqual(faltan, []);
});

test('los puntos de partida del catálogo son diseños completos', () => {
  for (const v of VESTIDOS) assert.equal(aConsulta(deConsulta(v.atelier)), new URLSearchParams(v.atelier).toString(), v.slug);
  assert.deepEqual(Object.keys(TINTE).sort(), [...LISTA_COLORES].sort());
});
