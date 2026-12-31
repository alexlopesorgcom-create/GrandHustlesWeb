import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { test } from 'node:test';

const leer = (f: string) => readFileSync(f, 'utf8');
const sinComentarios = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const clases = (s: string) => new Set([...s.matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]!));

// Dentro de un módulo, `.nota` es otra clase distinta de la global `.nota` y la regla nunca se aplica.
test('los módulos de estilo citan las clases globales con :global()', () => {
  const globales = clases(sinComentarios(leer('app/globals.css')).replace(/url\([^)]*\)/g, ''));
  const codigo = globSync('{app,components}/**/*.tsx').map(leer);
  const modulos = globSync('{app,components}/**/*.module.css');
  assert.ok(modulos.length > 20 && globales.has('nota'));
  for (const f of modulos) {
    const usan = codigo.filter((c) => c.includes(basename(f))).join('\n');
    const propias = clases(sinComentarios(leer(f)).replace(/:global\([^)]*\)|url\([^)]*\)/g, ''));
    const mudas = [...propias].filter((c) => globales.has(c) && !new RegExp(`\\be\\.${c}\\b`).test(usan));
    assert.deepEqual(mudas, [], f);
  }
});

// Al compilar, Lightning CSS borra `translate`, `rotate` y `scale` si la misma regla lleva también `transform`.
test('ninguna regla mezcla transform con translate, rotate o scale', () => {
  for (const f of ['app/globals.css', ...globSync('{app,components}/**/*.module.css')]) {
    const mezclas = [...sinComentarios(leer(f)).matchAll(/([^{}]*)\{([^{}]*)\}/g)]
      .filter(([, , d]) => /(^|[;\s])transform\s*:/.test(d!) && /(^|[;\s])(translate|rotate|scale)\s*:/.test(d!))
      .map(([, selector]) => selector!.trim());
    assert.deepEqual(mezclas, [], f);
  }
});
