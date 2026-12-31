import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { en } from '../../content/en.ts';
import { es } from '../../content/es.ts';
import { anchosDe, VESTIDOS, VISTAS } from '../../lib/catalogo.ts';
import { ARCOS_VERTICAL, ESCENAS } from '../../lib/eventos.ts';
import { con, dinero } from '../../lib/i18n.ts';
import { cambiaIdioma, ruta } from '../../lib/rutas.ts';

/** Aplana el diccionario a "clave.anidada" -> texto. */
const plano = (o: unknown, p = ''): [string, string][] =>
  typeof o === 'string' ? [[p, o]] : Object.entries(o as object).flatMap(([k, v]) => plano(v, p ? `${p}.${k}` : k));
const huecos = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const E = plano(es), N = new Map(plano(en));

test('los dos idiomas tienen exactamente los mismos textos y los mismos huecos', () => {
  assert.deepEqual([...N.keys()].sort(), E.map(([k]) => k).sort());
  for (const [k, v] of E) {
    assert.ok(v.trim() && N.get(k)!.trim(), `${k} está vacío`);
    assert.deepEqual(huecos(N.get(k)!), huecos(v), k);
  }
});

test('ningún texto en inglés se quedó en español', () => {
  const iguales = E.filter(([k, v]) => v.length > 14 && v === N.get(k)).map(([k]) => k);
  assert.deepEqual(iguales, []);
});

test('la identificación de SHINOVARE está en los dos idiomas', () => {
  assert.equal(es.cinta.marca, 'Prototipo desarrollado por SHINOVARE');
  assert.match(en.cinta.marca, /SHINOVARE/);
});

test('cada vestido y cada escena tienen todas sus fotografías', () => {
  const faltan: string[] = [];
  const hay = (base: string, anchos: readonly number[]) => {
    for (const x of [...anchos.map((w) => `${w}.avif`), `${anchos[1]}.webp`]) if (!existsSync(new URL(`../../public${base}-${x}`, import.meta.url))) faltan.push(`${base}-${x}`);
  };
  for (const v of VESTIDOS) for (const c of v.colores) for (const vista of c === v.colores[0] ? VISTAS : (['front'] as const)) hay(`/img/vestidos/${v.slug}-${c}-${vista}`, anchosDe(v.slug, c, vista));
  for (const { base, anchos } of [...Object.values(ESCENAS), ARCOS_VERTICAL]) hay(base, anchos);
  assert.deepEqual(faltan, []);
});

test('utilidades de idioma y dinero', () => {
  assert.equal(con('Quedan {n} de {x}', { n: 2, x: 'Azahar' }), 'Quedan 2 de Azahar');
  assert.equal(dinero(1680), '$1,680');
  assert.equal(ruta('en', 'vestidos', '/azahar'), '/en/vestidos/azahar');
  assert.equal(cambiaIdioma('/es/vestidos/azahar', 'en'), '/en/vestidos/azahar');
  assert.equal(cambiaIdioma('/es', 'en'), '/en');
});
