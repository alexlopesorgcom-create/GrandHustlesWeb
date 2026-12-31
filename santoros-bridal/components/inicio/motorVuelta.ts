/**
 * Motor de «La vuelta». Reproduce 40 fotogramas con transparencia sobre un lienzo.
 *
 * - El avance de la página marca el ángulo; arrastrar o mover el mando suma un desfase.
 * - Los archivos se guardan comprimidos y solo se decodifican los vecinos del ángulo actual.
 * - El bucle se detiene cuando nada cambia o la escena no está a la vista.
 */
const N = 40;
const EN_MEMORIA = 14;
/** Avance de la página -> fotograma. El vestido se detiene un poco en cada acto. */
const PAUTA: [number, number][] = [[0, 0], [0.12, 1.2], [0.36, 9.5], [0.48, 11.5], [0.68, 20.5], [0.8, 22], [1, 40]];

const suave = (x: number) => x * x * (3 - 2 * x);
const fotograma = (p: number) => {
  const i = Math.max(0, PAUTA.findIndex(([q]) => q >= p) - 1);
  const [p0, f0] = PAUTA[i]!;
  const [p1, f1] = PAUTA[i + 1] ?? PAUTA[i]!;
  return p1 === p0 ? f1 : f0 + (f1 - f0) * suave((p - p0) / (p1 - p0));
};
const mod = (x: number) => ((x % N) + N) % N;

export function girar(seccion: HTMLElement, nombres: { frente: string; perfil: string; espalda: string }): () => void {
  const q = <T extends HTMLElement>(s: string) => seccion.querySelector<T>(`[data-${s}]`)!;
  const escena = q('escena');
  const lienzo = q<HTMLCanvasElement>('lienzo');
  const frente = q<HTMLImageElement>('frente');
  const agarre = q('agarre');
  const mando = q<HTMLInputElement>('mando');
  const cx = lienzo.getContext('2d');
  if (!cx) return () => {};
  const fin = new AbortController();
  const { signal } = fin;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const estrecho = matchMedia('(max-aspect-ratio: 33/50)').matches;
  const ahorro = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const salto = ahorro ? 4 : 1;

  /* --- Fotogramas --- */
  const archivos: (Blob | undefined)[] = [];
  const mapas = new Map<number, ImageBitmap>();
  const pidiendo = new Set<number>();
  let actual = 0;
  let sentido = 1;

  const decodifica = (i: number) => {
    const b = archivos[i];
    if (!b || mapas.has(i) || pidiendo.has(i)) return;
    pidiendo.add(i);
    createImageBitmap(b).then((m) => {
      pidiendo.delete(i);
      if (signal.aborted) return m.close();
      mapas.set(i, m);
      if (mapas.size > EN_MEMORIA) {
        // Sale el más lejano al ángulo actual.
        let lejos = -1, d = -1;
        for (const k of mapas.keys()) {
          const x = Math.abs(((k - actual + N * 1.5) % N) - N / 2);
          if (x > d) { d = x; lejos = k; }
        }
        mapas.get(lejos)?.close();
        mapas.delete(lejos);
      }
      despierta();
    }, () => pidiendo.delete(i));
  };

  const descarga = async () => {
    const orden: number[] = [];
    for (const paso of [10, 5, 2, 1]) for (let i = 0; i < N; i += paso) if (i % salto === 0 && !orden.includes(i)) orden.push(i);
    const obrero = async () => {
      for (let i = orden.shift(); i !== undefined && !signal.aborted; i = orden.shift()) {
        try {
          const r = await fetch(`/img/vuelta/${estrecho ? 'm' : ''}${String(i).padStart(2, '0')}.webp`, { signal, priority: 'low' });
          if (r.ok) archivos[i] = await r.blob();
          despierta();
        } catch { /* Sin red: el vestido se queda de frente. */ }
      }
    };
    await Promise.all([obrero(), obrero(), obrero(), obrero()]);
  };

  /* --- Dibujo --- */
  const cerca = (i: number) => {
    for (let d = 0; d <= N / 2; d++) for (const s of [1, -1]) if (mapas.has(mod(i + d * s))) return mod(i + d * s);
    return -1;
  };
  let pintado = '';
  const dibuja = (a: number) => {
    let i = Math.floor(a), j = i + salto;
    i -= i % salto; j = i + salto;
    const f = (a - i) / salto;
    i = mod(i); j = mod(j);
    for (let k = -2; k <= 5; k++) decodifica(mod(i + k * salto * sentido));
    let A = mapas.get(i), B = mapas.get(j), mezcla = f;
    if (!A || !B) {
      const c = cerca(Math.round(a));
      if (c < 0) return false;
      A = mapas.get(c); B = undefined; mezcla = 0;
      pintado = '';
    }
    const llave = `${i}:${mezcla.toFixed(3)}`;
    if (llave === pintado) return true;
    if (B) pintado = llave;
    const { width: w, height: h } = A!;
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    // Suma ponderada de los dos vecinos: el giro se ve continuo con pocos fotogramas.
    cx.globalCompositeOperation = 'copy';
    cx.globalAlpha = 1 - mezcla;
    cx.drawImage(A!, 0, 0);
    if (B && mezcla > 0.004) {
      cx.globalCompositeOperation = 'lighter';
      cx.globalAlpha = mezcla;
      cx.drawImage(B, 0, 0);
    }
    return true;
  };

  /* --- Movimiento --- */
  let desfase = 0, inercia = 0, arrastra = false, yUltimo = window.scrollY, visible = true, pedido = 0, listo = false;
  let inicio = 0, recorrido = 1;
  const mide = () => {
    const r = seccion.getBoundingClientRect();
    inicio = r.top + window.scrollY - (parseFloat(getComputedStyle(escena).top) || 0);
    recorrido = seccion.offsetHeight - escena.offsetHeight;
    despierta();
  };
  const progreso = () => (recorrido < 40 ? 0 : Math.min(1, Math.max(0, (window.scrollY - inicio) / recorrido)));

  const cuadro = () => {
    pedido = 0;
    const p = progreso();
    if (!arrastra) {
      desfase += inercia;
      inercia *= 0.94;
      if (Math.abs(inercia) < 0.002) inercia = 0;
    }
    const meta = fotograma(p) + desfase;
    const antes = actual;
    actual += (meta - actual) * (quieto.matches ? 1 : 0.16);
    if (Math.abs(meta - actual) < 0.004) actual = meta;
    if (actual !== antes) sentido = actual > antes ? 1 : -1;
    const m = mod(actual);
    const hay = dibuja(m);
    const deFrente = Math.min(m, N - m) < 0.03;
    if (hay && !listo) { listo = true; lienzo.style.opacity = '1'; }
    frente.style.opacity = !listo || deFrente ? '1' : '0';

    seccion.style.setProperty('--p', p.toFixed(4));
    seccion.dataset.acto = p < 0.1 ? '0' : p < 0.34 ? '1' : p < 0.6 ? '2' : p < 0.88 ? '3' : '4';
    const g = Math.round((m * 360) / N) % 360;
    if (document.activeElement !== mando || inercia) mando.value = String(g);
    mando.setAttribute('aria-valuetext', g < 45 || g > 315 ? nombres.frente : g > 135 && g < 225 ? nombres.espalda : nombres.perfil);

    if (visible && (actual !== meta || inercia !== 0)) despierta();
  };
  function despierta() {
    if (!pedido && visible && !signal.aborted) pedido = requestAnimationFrame(cuadro);
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    // Al seguir bajando, el giro hecho a mano se deshace poco a poco.
    if (!arrastra && desfase) {
      desfase = desfase - Math.round(desfase / N) * N;
      desfase *= Math.max(0, 1 - Math.abs(y - yUltimo) / 420);
      actual = mod(actual) + (Math.round((fotograma(progreso()) + desfase - mod(actual)) / N)) * N;
    }
    yUltimo = y;
    despierta();
  }, { passive: true, signal });

  /* --- Arrastre horizontal (el vertical sigue siendo de la página) --- */
  let xPrevia = 0, tPrevio = 0;
  agarre.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    arrastra = true; inercia = 0; xPrevia = ev.clientX; tPrevio = ev.timeStamp;
    agarre.setPointerCapture(ev.pointerId);
    agarre.dataset.activo = '';
  }, { signal });
  agarre.addEventListener('pointermove', (ev) => {
    if (!arrastra) return;
    const d = ((ev.clientX - xPrevia) / Math.min(innerWidth, 900)) * N * 0.8;
    const dt = Math.max(8, ev.timeStamp - tPrevio);
    desfase += d;
    inercia = inercia * 0.6 + (d / dt) * 16 * 0.4;
    xPrevia = ev.clientX; tPrevio = ev.timeStamp;
    despierta();
  }, { signal });
  const suelta = () => {
    arrastra = false;
    if (quieto.matches) inercia = 0;
    delete agarre.dataset.activo;
    despierta();
  };
  agarre.addEventListener('pointerup', suelta, { signal });
  agarre.addEventListener('pointercancel', suelta, { signal });

  mando.addEventListener('input', () => {
    inercia = 0;
    const meta = (Number(mando.value) * N) / 360;
    let d = meta - mod(fotograma(progreso()) + desfase);
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    desfase += d;
    despierta();
  }, { signal });

  const io = new IntersectionObserver(([c]) => { visible = c!.isIntersecting; despierta(); });
  io.observe(seccion);
  const ro = new ResizeObserver(mide);
  ro.observe(seccion);
  mide();

  /* La primera pintura ya tiene su foto; los fotogramas esperan a que la página esté lista. */
  const empieza = () => ('requestIdleCallback' in window ? requestIdleCallback(() => void descarga(), { timeout: 1500 }) : setTimeout(() => void descarga(), 300));
  if (document.readyState === 'complete') empieza();
  else window.addEventListener('load', empieza, { once: true, signal });

  return () => {
    fin.abort();
    cancelAnimationFrame(pedido);
    io.disconnect();
    ro.disconnect();
    mapas.forEach((m) => m.close());
  };
}
