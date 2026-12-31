'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Foto } from '@/components/base/Foto';
import { useT } from '@/components/base/Textos';
import { Visor, type FotoVisor } from '@/components/base/Visor';
import { AFORO, ESCENAS, MOMENTOS } from '@/lib/eventos';
import { con } from '@/lib/i18n';
import { SALONES, type SalonId } from '@/lib/paquetes';
import { ruta } from '@/lib/rutas';
import { useBorrador } from '@/lib/traduccion';
import e from './eventos.module.css';

const LUGARES = Object.keys(SALONES) as SalonId[];

/** Cuatro salones que se abren como biombo, cinco momentos y un visor para verlos a pantalla completa. */
export function Galeria() {
  const { t, lang } = useT();
  const x = t.eventos;
  const [abierto, setAbierto] = useBorrador<SalonId>('eventos.salon', 'arcos');
  const [visor, setVisor] = useState<number | null>(null);
  const cotizar = (s: SalonId) => `${ruta(lang, 'paquetes')}?salon=${s}`;

  const fotos: FotoVisor[] = [
    ...LUGARES.map((id) => ({ ...ESCENAS[id], id, titulo: x.lugares[id].t, texto: x.lugares[id].d, alt: `${x.lugares[id].t}. ${x.lugares[id].d}` })),
    ...MOMENTOS.map((id) => ({ ...ESCENAS[id], id, titulo: x.escenas[id].t, texto: x.escenas[id].d, alt: `${x.escenas[id].t}. ${x.escenas[id].d}` })),
  ];

  return (
    <>
      <section aria-labelledby="salones">
        <h2 id="salones" className="oculto-visual">{x.salones}</h2>
        <ul className={e.salones}>
          {LUGARES.map((id, i) => {
            const { t: nombre, d } = x.lugares[id];
            const on = abierto === id;
            return (
              <li key={id} data-on={on || undefined}>
                <div className={e.salonFoto}><Foto {...ESCENAS[id]} alt={`${nombre}. ${d}`} sizes="(max-width: 960px) 160vw, 90vw" prioridad={i === 0} clase="foto-noche" /></div>
                <button type="button" className={e.abre} aria-expanded={on} aria-controls={`salon-${id}`} onClick={() => setAbierto(id)}><span>{nombre}</span></button>
                <div id={`salon-${id}`} className={e.salonTexto}>
                  <h3 className="t-2xl">{nombre}</h3>
                  <p>{d}</p>
                  <p className="nota">{con(x.invitados, { a: AFORO[id][0], b: AFORO[id][1] })}</p>
                  <p className="acciones">
                    <Link href={cotizar(id)} className="etiqueta">{x.usar}</Link>
                    <button type="button" className="hilo" onClick={() => setVisor(i)} aria-label={`${x.ampliar}: ${nombre}`}>{x.ampliar}</button>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={e.momentos} aria-labelledby="momentos">
        <h2 id="momentos" className="t-3xl">{x.momentos}</h2>
        <ul>
          {MOMENTOS.map((id, i) => (
            <li key={id} data-id={id}>
              <button type="button" onClick={() => setVisor(LUGARES.length + i)} aria-label={`${x.ampliar}: ${x.escenas[id].t}`}>
                <Foto {...ESCENAS[id]} alt="" sizes={`(max-width: 760px) 92vw, ${id === 'mesa' || id === 'corona' ? '60vw' : '42vw'}`} clase="foto-noche" />
              </button>
              <h3 className="t-xl">{x.escenas[id].t}</h3>
              <p className="suave">{x.escenas[id].d}</p>
            </li>
          ))}
        </ul>
      </section>

      <Visor
        fotos={fotos} indice={visor} alCambiar={setVisor} alCerrar={() => setVisor(null)} tono="noche"
        accion={(f) => (f.id in SALONES ? <Link href={cotizar(f.id as SalonId)} className={`hilo ${e.accion}`}>{x.usar}</Link> : null)}
      />
    </>
  );
}
