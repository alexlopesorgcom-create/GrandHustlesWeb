/**
 * Imagen para compartir el enlace (1200 × 630), tomada de la propia portada.
 *
 *   npm run build && npm start        (en otra terminal)
 *   node tools/og.mjs [http://localhost:3000]
 *
 * Usa el Playwright instalado en el equipo; no es una dependencia del proyecto.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] ?? 'http://localhost:3000';
const destino = fileURLToPath(new URL('../public/img/og.jpg', import.meta.url));

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
await pagina.goto(`${base}/es`, { waitUntil: 'networkidle' });
// En una imagen no se puede pulsar nada: fuera los controles. Se quedan la marca y las dos identificaciones.
await pagina.addStyleTag({
  content: `header :is(nav, button, a:not([href="/es"])), a[href$="/prototipo"], main .acciones, label:has([data-mando]) { visibility: hidden !important; }`,
});
await pagina.waitForTimeout(800);
await pagina.screenshot({ path: destino, type: 'jpeg', quality: 86 });
await navegador.close();
console.log(destino);
