'use client';

import { useEffect, useRef, useState } from 'react';
import { FotoVestido } from '@/components/base/Foto';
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

/** Donde la fotografía queda arriba y los textos se apilan debajo. Igual que en `ficha.module.css`. */
const APILADO = '(max-width: 960px) and (max-aspect-ratio: 1/1)';
const TAMANO = '(max-width: 960px) 100vw, 55vw';

/** La fotografía se queda fija y la cámara viaja a la parte del vestido que se está leyendo. */
export function Recorrido({ v }: { v: Vestido }) {
  const { t, lang } = useT();
  /** −1 hasta que se llega a la primera. */
  const [leida, setLeida] = useState(-1);
  const parada = Math.max(0, leida);
  const siguiente = leida < 0 ? undefined : PARADAS[leida + 1];
  const lista = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const l = lista.current;
    if (!l) return;
    const pasos = [...l.children];
    const leidos = pasos.map(() => false);
    const apilado = matchMedia(APILADO);
    let io: IntersectionObserver | undefined;
    // Lado a lado, el relevo llega con el texto; apilados, cuando el nuevo cubre medio anterior.
    const mira = () => {
      io?.disconnect();
      const abajo = apilado.matches ? `${Math.round(pasos[0]!.clientHeight / 2)}px` : '46%';
      // Cuenta todo lo que queda por encima de la línea de lectura: un salto largo no se deja ninguna parada.
      io = new IntersectionObserver((cs) => {
        for (const c of cs) leidos[pasos.indexOf(c.target)] = c.isIntersecting;
        setLeida(leidos.lastIndexOf(true));
      }, { rootMargin: `99999px 0px -${abajo} 0px` });
      for (const p of pasos) io.observe(p);
    };
    const ro = new ResizeObserver(mira);
    ro.observe(l);
    return () => {
      ro.disconnect();
      io?.disconnect();
    };
  }, []);

  return (
    <section className={e.recorrido} aria-labelledby="recorrido">
      <h2 id="recorrido" className={`t-2xl ${e.recorridoTitulo}`}>{t.ficha.recorrido}</h2>
      <div className={e.recorridoRejilla}>
        <div className={e.fija}>
          <Escenario v={v} color={v.colores[0]} vista={PARADAS[parada]!.vista} sizes={TAMANO} prioridad={false} />
          {/* La fotografía siguiente se adelanta: el relevo no espera a la red. */}
          {siguiente && <div hidden><FotoVestido slug={v.slug} color={v.colores[0]} vista={siguiente.vista} alt="" sizes={TAMANO} prioridad="baja" /></div>}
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
