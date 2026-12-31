'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { useT } from '@/components/base/Textos';
import { NEGOCIO } from '@/lib/negocio';
import { ruta } from '@/lib/rutas';
import { girar } from './motorVuelta';
import { Quinceanera } from './Quinceanera';
import e from './vuelta.module.css';

const VERTICAL = '(max-aspect-ratio: 4/5)';
const ESTRECHO = '(max-aspect-ratio: 33/50)';

/** La firma del sitio: el vestido da una vuelta completa en el salón mientras se baja o se arrastra. */
export function LaVuelta() {
  const { t, lang } = useT();
  const h = t.home;
  const seccion = useRef<HTMLElement>(null);

  useEffect(() => {
    const s = seccion.current;
    if (!s) return;
    const v = t.ficha.vistas;
    return girar(s, { frente: v.front, perfil: v.side, espalda: v.back });
  }, [t]);

  return (
    <section ref={seccion} className={e.vuelta} data-tono="noche" data-acto="0">
      <div className={e.escena} data-escena>
        <picture>
          <source media={VERTICAL} type="image/avif" srcSet="/img/vuelta/salon-m-720.avif 720w, /img/vuelta/salon-m-1080.avif 1080w" sizes="150vw" />
          <source type="image/avif" srcSet="/img/vuelta/salon-1280.avif 1280w, /img/vuelta/salon-1920.avif 1920w, /img/vuelta/salon-2400.avif 2400w" sizes="100vw" />
          <img src="/img/vuelta/salon-1920.webp" width={2400} height={1500} alt="" className={e.salon} decoding="async" />
        </picture>

        <h1 className={e.titulo}>
          <span className={e.antes}>{h.antes}</span>{' '}
          <Quinceanera />{' '}
          <span className={e.despues}>{h.despues}</span>
        </h1>

        <div className={e.marco}>
          <picture>
            <source media={ESTRECHO} type="image/avif" srcSet="/img/vuelta/frente-m.avif" />
            <source media={ESTRECHO} srcSet="/img/vuelta/frente-m.webp" />
            <source type="image/avif" srcSet="/img/vuelta/frente.avif" />
            <img src="/img/vuelta/frente.webp" width={2400} height={1500} alt="" className={e.frente} fetchPriority="high" data-frente />
          </picture>
          <canvas className={e.lienzo} aria-hidden="true" data-lienzo />
        </div>
        <div className={e.agarre} data-agarre aria-hidden="true" />

        <div className={e.entrada}>
          <p>{h.entrada}</p>
          <div className="acciones">
            <Link href={ruta(lang, 'vestidos')} className="etiqueta">{h.ver}</Link>
            <Link href={ruta(lang, 'citas')} className="hilo">{h.cita}</Link>
          </div>
        </div>

        <ol className={e.actos}>
          {h.actos.map((a) => (
            <li key={a.t}>
              <h2 className="t-xl">{a.t}</h2>
              <p>{a.d}</p>
            </li>
          ))}
        </ol>

        <label className={e.mando}>
          <span className={e.alBajar}>{h.gira}</span>
          <span className={e.quieto}>{h.giraQuieto}</span>
          <input type="range" min={0} max={359} step={9} defaultValue={0} aria-label={h.girar} data-mando />
        </label>
        <p className={e.lugar}>
          <span>{NEGOCIO.calle}, {NEGOCIO.ciudad}</span>
          <span className={e.ilustrativa}>{t.comun.ilustrativa}</span>
        </p>
        <div className={e.encaje} aria-hidden="true" />
      </div>
    </section>
  );
}
