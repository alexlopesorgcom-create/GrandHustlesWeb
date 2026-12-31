/**
 *   npm run build && npm run test:e2e                 levanta `next start` y prueba
 *   URL_BASE=https://… npm run test:e2e               prueba un despliegue
 *   npm run test:e2e -- bolsa                         solo las que contienen «bolsa»
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { correr } from './marco.mjs';
import './comunes.mjs';
import './tienda.mjs';
import './servicios.mjs';
import './panel.mjs';
import './transiciones.mjs';

const aqui = fileURLToPath(new URL('.', import.meta.url));
const salida = `${aqui}salida`;
mkdirSync(salida, { recursive: true });

const puerto = process.env.PUERTO ?? '3210';
let base = process.env.URL_BASE?.replace(/\/$/, ''), servidor;
if (!base) {
  base = `http://localhost:${puerto}`;
  servidor = spawn(process.execPath, [`${aqui}../../node_modules/next/dist/bin/next`, 'start', '-p', puerto], { cwd: `${aqui}../..`, stdio: ['ignore', 'ignore', 'inherit'] });
  for (let i = 0; ; i++) {
    if (await fetch(`${base}/es`).then((r) => r.ok, () => false)) break;
    if (i > 60 || servidor.exitCode !== null) { console.error('El servidor no arrancó. ¿Falta `npm run build`?'); process.exit(2); }
    await new Promise((r) => setTimeout(r, 500));
  }
}
const mal = await correr({ base, filtro: process.argv[2], hilos: Number(process.env.HILOS ?? 3), salida });
servidor?.kill();
process.exit(mal ? 1 : 0);
