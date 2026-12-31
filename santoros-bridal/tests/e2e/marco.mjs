/**
 * Corredor mínimo sobre Playwright. Cada prueba abre su propio navegador limpio y, al terminar,
 * comprueba tres cosas que valen para todo el sitio: ningún error en consola, ninguna petición
 * fuera de este dominio y ningún dato enviado (solo GET).
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cargar = (m) => {
  try {
    return require(m);
  } catch {
    console.error('Falta Playwright. Instálalo con: npm i -D playwright && npx playwright install chromium');
    process.exit(2);
  }
};
const { chromium } = cargar('playwright');
export const { expect } = cargar('playwright/test');
export { assert };

export const ESCRITORIO = { viewport: { width: 1440, height: 900 } };
export const MOVIL = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
export const LLAVE = 'santoros-demo-v1';

/** Compara dos capturas PNG en base64: mayor diferencia, diferencia media y cuánto rojo domina en la primera. */
export const distancia = (p, a, b) => p.evaluate(async (fotos) => {
  const [x, y] = await Promise.all(fotos.map(async (f) => {
    const i = new Image(); i.src = `data:image/png;base64,${f}`; await i.decode();
    const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), t = c.getContext('2d');
    t.drawImage(i, 0, 0); return t.getImageData(0, 0, i.width, i.height).data;
  }));
  let mayor = Math.abs(x.length - y.length), suma = 0, rojo = 0;
  for (let i = 0; i < x.length; i++) { const d = Math.abs(x[i] - y[i]); mayor = Math.max(mayor, d); suma += d; if (i % 4 === 0) rojo += x[i] - x[i + 1]; }
  return { mayor, media: suma / (x.length * 0.75), rojo: rojo / (x.length / 4) };
}, [a, b]);

const lista = [];
/** opciones: { movil, quieto, js, permite: RegExp de errores esperados, inicio: estado previo de la demo } */
export const prueba = (nombre, fn, opciones = {}) => lista.push({ nombre, fn, opciones });

async function una(navegador, base, { nombre, fn, opciones: o }, salida) {
  const contexto = await navegador.newContext({
    ...(o.movil ? MOVIL : ESCRITORIO), ...(o.ventana ? { viewport: o.ventana } : {}),
    baseURL: base, locale: 'es-US', javaScriptEnabled: o.js !== false, reducedMotion: o.quieto ? 'reduce' : 'no-preference', acceptDownloads: true,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const p = await contexto.newPage();
  p.setDefaultTimeout(12000);
  const fallos = [];
  p.on('console', (m) => m.type() === 'error' && fallos.push(`consola: ${m.text().slice(0, 300)}`));
  p.on('pageerror', (x) => fallos.push(`excepción: ${String(x).slice(0, 300)}`));
  contexto.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(base) && !/^(data|blob|about):/.test(u)) fallos.push(`petición externa: ${u.slice(0, 200)}`);
    if (r.method() !== 'GET' && r.method() !== 'HEAD') fallos.push(`envío ${r.method()}: ${u.slice(0, 200)}`);
  });
  if (o.inicio) await contexto.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [LLAVE, JSON.stringify(o.inicio)]);
  const t = performance.now();
  let error = null;
  try {
    await fn({
      p, contexto, base,
      ir: async (ruta) => { const r = await p.goto(ruta, { waitUntil: 'load' }); await p.waitForTimeout(o.js === false ? 0 : 350); return r; },
      demo: () => p.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}'), LLAVE),
    });
    const graves = fallos.filter((f) => !(o.permite && o.permite.test(f)));
    assert.deepEqual(graves, [], 'La página no debe dar errores ni hablar con nadie');
    assert.deepEqual(await contexto.cookies(), [], 'La demo no usa cookies');
  } catch (e) {
    error = e;
    await p.screenshot({ path: `${salida}/${nombre.replace(/[^\p{L}\d]+/gu, '-')}.png` }).catch(() => {});
  }
  await contexto.close();
  return { nombre, ms: Math.round(performance.now() - t), error };
}

export async function correr({ base, filtro, hilos, salida }) {
  const navegador = await chromium.launch();
  const cola = lista.filter((x) => !filtro || x.nombre.toLowerCase().includes(filtro.toLowerCase()));
  const total = cola.length, hechas = [];
  await Promise.all(Array.from({ length: hilos }, async () => {
    for (let x = cola.shift(); x; x = cola.shift()) {
      const r = await una(navegador, base, x, salida);
      hechas.push(r);
      console.log(`${r.error ? 'FALLA' : 'bien '} ${r.nombre} (${r.ms} ms)`);
      if (r.error) console.log(String(r.error.message ?? r.error).split('\n').slice(0, 14).map((l) => `        ${l}`).join('\n'));
    }
  }));
  await navegador.close();
  const mal = hechas.filter((x) => x.error).length;
  console.log(`\n${total - mal} de ${total} pruebas pasan`);
  return mal;
}
