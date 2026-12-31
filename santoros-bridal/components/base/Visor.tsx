'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Dialogo } from './Dialogo';
import { Foto } from './Foto';
import { Icono } from './Icono';
import { useT } from './Textos';
import { con } from '@/lib/i18n';
import e from './visor.module.css';

export interface FotoVisor {
  id: string;
  base: string;
  anchos: readonly number[];
  ancho: number;
  alto: number;
  alt: string;
  titulo: string;
  texto?: string;
}

const MAX = 4;

/** Pantalla completa con zoom: pellizco, doble toque, rueda o teclado; deslizar pasa de foto. */
export function Visor({ fotos, indice, alCambiar, alCerrar, tono = 'dia', accion }: {
  fotos: FotoVisor[]; indice: number | null; alCambiar: (i: number) => void; alCerrar: () => void; tono?: 'dia' | 'noche'; accion?: (f: FotoVisor) => React.ReactNode;
}) {
  const { t } = useT();
  const abierto = indice !== null;
  const i = indice ?? 0;
  const f = fotos[i];
  const mesa = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const m = useRef({ k: 1, x: 0, y: 0 });
  const [acercada, setAcercada] = useState(false);

  const pinta = useCallback((suave = false) => {
    const h = hoja.current, c = mesa.current;
    if (!h || !c) return;
    const { k } = m.current;
    // La imagen no se puede arrastrar fuera de su marco.
    const lx = Math.max(0, (h.offsetWidth * k - c.clientWidth) / 2), ly = Math.max(0, (h.offsetHeight * k - c.clientHeight) / 2);
    m.current.x = Math.max(-lx, Math.min(lx, m.current.x));
    m.current.y = Math.max(-ly, Math.min(ly, m.current.y));
    h.style.transition = suave ? 'transform .45s cubic-bezier(.2,.75,.15,1)' : 'none';
    h.style.transform = `translate(${m.current.x}px, ${m.current.y}px) scale(${k})`;
    setAcercada(k > 1.02);
  }, []);
  const zoom = useCallback((k: number, cx = 0, cy = 0, suave = true) => {
    const a = m.current, n = Math.max(1, Math.min(MAX, k));
    m.current = { k: n, x: cx - ((cx - a.x) * n) / a.k, y: cy - ((cy - a.y) * n) / a.k };
    if (n === 1) m.current = { k: 1, x: 0, y: 0 };
    pinta(suave);
  }, [pinta]);
  const pasa = useCallback((d: number) => alCambiar((i + d + fotos.length) % fotos.length), [alCambiar, i, fotos.length]);

  useEffect(() => {
    m.current = { k: 1, x: 0, y: 0 };
    pinta();
  }, [i, abierto, pinta]);

  useEffect(() => {
    const c = mesa.current;
    if (!c || !abierto) return;
    const fin = new AbortController();
    const { signal } = fin;
    const dedos = new Map<number, { x: number; y: number }>();
    let d0 = 0, k0 = 1, ini = { x: 0, y: 0, t: 0 }, ultimo = { x: 0, y: 0, t: 0 }, movio = false;
    const rel = (x: number, y: number) => { const r = c.getBoundingClientRect(); return { x: x - r.left - r.width / 2, y: y - r.top - r.height / 2 }; };
    c.addEventListener('pointerdown', (ev) => {
      if ((ev.target as HTMLElement).closest('button')) return;
      c.setPointerCapture(ev.pointerId);
      dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      movio = false;
      ini = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp };
      if (dedos.size === 2) {
        const [a, b] = [...dedos.values()] as [{ x: number; y: number }, { x: number; y: number }];
        d0 = Math.hypot(a.x - b.x, a.y - b.y); k0 = m.current.k;
      }
    }, { signal });
    c.addEventListener('pointermove', (ev) => {
      const p = dedos.get(ev.pointerId);
      if (!p) return;
      const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
      dedos.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (Math.hypot(ev.clientX - ini.x, ev.clientY - ini.y) > 8) movio = true;
      if (dedos.size === 2) {
        const [a, b] = [...dedos.values()] as [{ x: number; y: number }, { x: number; y: number }];
        const c2 = rel((a.x + b.x) / 2, (a.y + b.y) / 2);
        zoom((k0 * Math.hypot(a.x - b.x, a.y - b.y)) / d0, c2.x, c2.y, false);
      } else if (m.current.k > 1) { m.current.x += dx; m.current.y += dy; pinta(); }
      else if (hoja.current && movio) { hoja.current.style.transition = 'none'; hoja.current.style.transform = `translateX(${(ev.clientX - ini.x) * 0.6}px)`; }
    }, { signal });
    const suelta = (ev: PointerEvent) => {
      if (!dedos.delete(ev.pointerId) || dedos.size) return;
      const dx = ev.clientX - ini.x, dt = ev.timeStamp - ini.t;
      if (m.current.k === 1 && movio && ev.type === 'pointerup' && fotos.length > 1 && (Math.abs(dx) > 90 || (Math.abs(dx) > 40 && dt < 260))) return pasa(dx < 0 ? 1 : -1);
      if (!movio && ev.type === 'pointerup') {
        const p = rel(ev.clientX, ev.clientY);
        const doble = ev.timeStamp - ultimo.t < 320 && Math.hypot(ev.clientX - ultimo.x, ev.clientY - ultimo.y) < 30;
        // Con ratón basta un clic; en táctil, dos toques.
        if (ev.pointerType === 'mouse' || doble) { zoom(m.current.k > 1 ? 1 : 2.4, p.x, p.y); ultimo = { x: 0, y: 0, t: 0 }; }
        else ultimo = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp };
        return;
      }
      pinta(true);
    };
    c.addEventListener('pointerup', suelta, { signal });
    c.addEventListener('pointercancel', suelta, { signal });
    c.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      const p = rel(ev.clientX, ev.clientY);
      zoom(m.current.k * Math.exp(-ev.deltaY * 0.0022), p.x, p.y, false);
    }, { passive: false, signal });
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight' && fotos.length > 1) pasa(1);
      else if (ev.key === 'ArrowLeft' && fotos.length > 1) pasa(-1);
      else if (ev.key === '+' || ev.key === '=') zoom(m.current.k * 1.5);
      else if (ev.key === '-') zoom(m.current.k / 1.5);
      else return;
      ev.preventDefault();
    }, { signal });
    return () => fin.abort();
  }, [abierto, zoom, pinta, pasa, fotos.length]);

  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo={f?.titulo ?? ''} tituloOculto tipo="pantalla" tono={tono}>
      {f && (
        <div className={e.visor}>
          <div ref={mesa} className={e.mesa} data-acercada={acercada || undefined}>
            <div ref={hoja} className={e.hoja} key={f.id} style={{ '--r': f.ancho / f.alto } as React.CSSProperties}>
              <Foto base={f.base} anchos={f.anchos} ancho={f.ancho} alto={f.alto} alt={f.alt} sizes={`${Math.min(f.anchos.at(-1)!, 1920)}px`} prioridad clase={tono === 'dia' ? 'foto' : 'foto-noche'} />
            </div>
          </div>
          <div className={e.pie}>
            <div className={e.texto} aria-live="polite">
              <p className="t-l">{f.titulo}</p>
              {f.texto && <p className="nota">{f.texto}</p>}
              <p className="nota">{t.comun.ilustrativa}{fotos.length > 1 && `, ${con(t.eventos.de, { i: i + 1, n: fotos.length })}`}</p>
            </div>
            <div className={e.mandos}>
              {accion?.(f)}
              <button type="button" onClick={() => zoom(m.current.k > 1 ? 1 : 2.4)} aria-pressed={acercada} aria-label={t.ficha.ampliar}><Icono de={acercada ? 'menos' : 'mas'} tam={24} /></button>
              {fotos.length > 1 && <button type="button" onClick={() => pasa(-1)} aria-label={t.comun.anterior}><Icono de="izquierda" tam={26} /></button>}
              {fotos.length > 1 && <button type="button" onClick={() => pasa(1)} aria-label={t.comun.siguiente}><Icono de="derecha" tam={26} /></button>}
            </div>
          </div>
        </div>
      )}
    </Dialogo>
  );
}
