import { useEffect, useState } from 'react';

/**
 * Cambiar de idioma no mueve la página ni borra lo que se estaba llenando.
 * Todo vive en memoria: ni se guarda ni pasa a otras páginas.
 */
const borradores = new Map<string, unknown>();
/** Qué se leía al pedir el otro idioma: el camino de hijos desde <main>, su altura en pantalla y si había un diálogo encima. */
let lectura: { y: number; hijos: number[]; alto: number; dialogo: boolean } | null = null;

const contenido = (): Element | null => document.getElementById('contenido');

/** Apunta el lugar justo antes de cambiar de idioma. */
export function apuntaLectura() {
  const medio = window.innerHeight * .4;
  const hijos: number[] = [];
  let n = contenido();
  if (!n) return;
  for (;;) {
    const i: number = [...n.children].findIndex((h) => {
      const r = h.getBoundingClientRect();
      return r.width > 0 && r.top <= medio && r.bottom > medio;
    });
    if (i < 0) break;
    hijos.push(i);
    n = n.children[i]!;
  }
  lectura = { y: window.scrollY, hijos, alto: n.getBoundingClientRect().top, dialogo: 'dialogo' in document.documentElement.dataset };
}

/** Ya en la página traducida, pone a la misma altura lo que se estaba leyendo. */
export function retomaLectura() {
  if (!lectura) return;
  const { y, hijos, alto, dialogo } = lectura;
  lectura = null;
  // El menú desde el que se pidió se va con la página: se funden juntos (ver Dialogo).
  if (dialogo) document.documentElement.dataset.dialogo = 'pagina';
  window.scrollTo({ top: y, behavior: 'instant' });
  if (y < 8) return;
  let n = contenido();
  for (const i of hijos) n = n?.children[i] ?? n;
  if (n) window.scrollBy({ top: n.getBoundingClientRect().top - alto, behavior: 'instant' });
}

/** Como useState, para lo que se está llenando: al cambiar de idioma sigue ahí. */
export function useBorrador<T>(clave: string, inicial: T) {
  const [valor, poner] = useState<T>(() => (lectura && borradores.has(clave) ? (borradores.get(clave) as T) : inicial));
  useEffect(() => { borradores.set(clave, valor); }, [clave, valor]);
  return [valor, poner] as const;
}
