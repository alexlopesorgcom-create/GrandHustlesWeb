'use client';

import { useEffect, useRef, useState } from 'react';
import { useT } from '@/components/base/Textos';
import type { Vestido, Vista } from '@/lib/catalogo';
import { Escenario } from './Escenario';
import e from './ficha.module.css';

const PARADAS = [
  { dato: 'tela', vista: 'side' },
  { dato: 'corpino', vista: 'bod' },
  { dato: 'espalda', vista: 'back' },
  { dato: 'bajo', vista: 'hem' },
] as const satisfies { dato: string; vista: Vista }[];

/** La fotografía se queda fija y la cámara viaja a la parte del vestido que se está leyendo. */
export function Recorrido({ v }: { v: Vestido }) {
  const { t, lang } = useT();
  const [parada, setParada] = useState(0);
  const lista = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const l = lista.current;
    if (!l) return;
    const pasos = [...l.children];
    const io = new IntersectionObserver((cs) => {
      for (const c of cs) if (c.isIntersecting) setParada(pasos.indexOf(c.target));
    }, { rootMargin: '-52% 0px -46% 0px' });
    pasos.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, []);

  return (
    <section className={e.recorrido} aria-labelledby="recorrido">
      <h2 id="recorrido" className={`t-2xl ${e.recorridoTitulo}`}>{t.ficha.recorrido}</h2>
      <div className={e.recorridoRejilla}>
        <div className={e.fija}>
          <Escenario v={v} color={v.colores[0]} vista={PARADAS[parada]!.vista} sizes="(max-width: 900px) 100vw, 55vw" prioridad={false} />
        </div>
        <ol ref={lista} className={e.paradas}>
          {PARADAS.map((p, i) => (
            <li key={p.dato} data-on={i === parada || undefined}>
              <div>
                <h3 className="t-xl">{t.ficha[p.dato]}</h3>
                <p className="t-l">{v[p.dato][lang]}{p.dato === 'tela' && '.'}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
