import type { Capa } from '@/lib/atelier';

/**
 * Tiñe y apila capas renderizadas por separado. Cada pieza trae dos imágenes:
 * «d», la luz sobre tela blanca (se multiplica por el color), y «g», el brillo con
 * el recorte en su alfa (se suma). Así cualquier color conserva pliegues y reflejos.
 */
const BASE = '/img/atelier/';
const cache = new Map<string, Promise<HTMLImageElement>>();
const TOPE = 40;

const imagen = (nombre: string): Promise<HTMLImageElement> => {
  const hay = cache.get(nombre);
  if (hay) {
    // La más usada vuelve al final de la cola.
    cache.delete(nombre);
    cache.set(nombre, hay);
    return hay;
  }
  const p = new Promise<HTMLImageElement>((bien, mal) => {
    const im = new Image();
    im.decoding = 'async';
    im.src = `${BASE}${nombre}.webp`;
    im.decode().then(() => bien(im), mal);
  });
  p.catch(() => cache.delete(nombre));
  cache.set(nombre, p);
  if (cache.size > TOPE) cache.delete(cache.keys().next().value!);
  return p;
};

export interface Receta {
  lado: 'f' | 'b';
  falda: string;
  capas: Capa[];
}

const archivos = ({ lado, falda, capas }: Receta): string[] => {
  const n = [`${lado}-sombra-${falda}`];
  for (const c of capas) {
    if (c.id.startsWith('form')) n.push(`${lado}-${c.id}`);
    else {
      n.push(`${lado}-${c.id}-g`);
      if (!c.soloBrillo) n.push(`${lado}-${c.id}-d`);
      if (c.mascara) n.push(`${lado}-${c.mascara}-g`);
    }
  }
  return [...new Set(n)];
};

export const precargar = (r: Receta) => void Promise.allSettled(archivos(r).map(imagen));

const lienzo = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** Devuelve el turno al navegador: dibujar un vestido no debe congelar el desplazamiento. */
const respiro = (): Promise<void> => ('scheduler' in window && 'yield' in scheduler ? scheduler.yield() : new Promise((sigue) => setTimeout(sigue)));

/** Carga lo necesario y dibuja la receta en `destino`, capa a capa. Devuelve false si dejó de hacer falta. */
export async function componer(destino: HTMLCanvasElement, receta: Receta, vigente: () => boolean = () => true): Promise<boolean> {
  const nombres = archivos(receta);
  const cargadas = await Promise.all(nombres.map(imagen));
  if (!vigente()) return false;
  const im = new Map(nombres.map((n, i) => [n, cargadas[i]!]));
  const { width: w, height: h } = destino;
  // Se apila aparte y se copia al final: a medio hacer no se ve.
  const pila = lienzo(w, h);
  const cx = pila.getContext('2d')!;
  const tmp = lienzo(w, h);
  const t = tmp.getContext('2d')!;
  const aux = lienzo(w, h);
  const a = aux.getContext('2d')!;
  cx.imageSmoothingQuality = t.imageSmoothingQuality = a.imageSmoothingQuality = 'high';
  const { lado } = receta;

  cx.globalCompositeOperation = 'copy';
  cx.drawImage(im.get(nombres[0]!)!, 0, 0, w, h);

  for (const c of receta.capas) {
    await respiro();
    if (!vigente()) return false;
    cx.globalCompositeOperation = 'source-over';
    if (c.id.startsWith('form')) {
      cx.drawImage(im.get(`${lado}-${c.id}`)!, 0, 0, w, h);
      continue;
    }
    const g = im.get(`${lado}-${c.id}-g`)!;
    t.globalCompositeOperation = 'copy';
    if (c.soloBrillo) t.drawImage(g, 0, 0, w, h);
    else {
      t.drawImage(im.get(`${lado}-${c.id}-d`)!, 0, 0, w, h);
      t.globalCompositeOperation = 'multiply';
      t.fillStyle = c.color ?? '#fff';
      t.fillRect(0, 0, w, h);
      if (c.metal) {
        // El hilo metálico es más oscuro en los pliegues y su reflejo también lleva color.
        t.fillStyle = '#d6d6d6';
        t.fillRect(0, 0, w, h);
        t.globalCompositeOperation = 'lighter';
        a.globalCompositeOperation = 'copy';
        a.drawImage(g, 0, 0, w, h);
        a.globalCompositeOperation = 'multiply';
        a.fillStyle = c.color ?? '#fff';
        a.fillRect(0, 0, w, h);
        a.globalCompositeOperation = 'destination-in';
        a.drawImage(g, 0, 0, w, h);
        t.drawImage(aux, 0, 0);
        t.drawImage(aux, 0, 0);
      } else {
        t.globalCompositeOperation = 'lighter';
        t.drawImage(g, 0, 0, w, h);
      }
      t.globalCompositeOperation = 'destination-in';
      t.drawImage(g, 0, 0, w, h);
    }
    if (c.mascara) {
      t.globalCompositeOperation = 'destination-in';
      t.drawImage(im.get(`${lado}-${c.mascara}-g`)!, 0, 0, w, h);
    }
    if (c.soloBrillo) cx.globalCompositeOperation = 'lighter';
    cx.drawImage(tmp, 0, 0);
  }
  const final = destino.getContext('2d')!;
  final.globalCompositeOperation = 'copy';
  final.drawImage(pila, 0, 0);
  return true;
}
