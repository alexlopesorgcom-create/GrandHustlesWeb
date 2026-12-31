'use client';

import Link from 'next/link';
import { useEffect, useRef, ViewTransition } from 'react';
import { FotoVestido } from '@/components/base/Foto';
import { Icono } from '@/components/base/Icono';
import { Precio } from '@/components/base/Precio';
import { useT } from '@/components/base/Textos';
import { Favorito } from '@/components/catalogo/Favorito';
import { altVestido } from '@/components/catalogo/textos';
import { VESTIDOS } from '@/lib/catalogo';
import { ruta } from '@/lib/rutas';
import e from './perchero.module.css';

/** Doce fotografías colgadas de un hilo. Al recorrerlo, se mecen con la velocidad. */
export function Perchero() {
  const { t, lang } = useT();
  const riel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const r = riel.current;
    if (!r) return;
    const fin = new AbortController();
    const { signal } = fin;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)');

    // Péndulo amortiguado: la velocidad del recorrido empuja y el peso lo detiene.
    let angulo = 0, v = 0, x = r.scrollLeft, pedido = 0;
    const cuadro = () => {
      const nueva = r.scrollLeft;
      v += Math.max(-1.6, Math.min(1.6, (nueva - x) * 0.018)) - angulo * 0.045;
      v *= 0.93;
      angulo = Math.max(-5, Math.min(5, angulo + v));
      x = nueva;
      r.style.setProperty('--vaiven', angulo.toFixed(3));
      if (Math.abs(angulo) > 0.01 || Math.abs(v) > 0.01) pedido = requestAnimationFrame(cuadro);
      else { pedido = 0; angulo = v = 0; r.style.setProperty('--vaiven', '0'); }
    };
    r.addEventListener('scroll', () => { if (!pedido && !quieto.matches) pedido = requestAnimationFrame(cuadro); }, { passive: true, signal });

    // Con ratón también se puede arrastrar; en táctil manda el desplazamiento nativo.
    let desde: { x: number; s: number } | null = null, movio = 0, vel = 0, inercia = 0;
    r.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'mouse' || ev.button !== 0) return;
      desde = { x: ev.clientX, s: r.scrollLeft }; movio = 0; vel = 0; cancelAnimationFrame(inercia);
    }, { signal });
    window.addEventListener('pointermove', (ev) => {
      if (!desde) return;
      const d = ev.clientX - desde.x;
      if (Math.abs(d) > 5) { movio = Math.abs(d); r.dataset.arrastra = ''; }
      vel = r.scrollLeft; r.scrollLeft = desde.s - d; vel = r.scrollLeft - vel;
    }, { signal });
    window.addEventListener('pointerup', () => {
      if (!desde) return;
      desde = null;
      const sigue = () => {
        r.scrollLeft += vel; vel *= 0.94;
        if (Math.abs(vel) > 0.6 && !quieto.matches) inercia = requestAnimationFrame(sigue);
        else delete r.dataset.arrastra;
      };
      sigue();
    }, { signal });
    r.addEventListener('click', (ev) => { if (movio > 5) { ev.preventDefault(); ev.stopPropagation(); movio = 0; } }, { capture: true, signal });
    r.addEventListener('dragstart', (ev) => ev.preventDefault(), { signal });
    return () => { fin.abort(); cancelAnimationFrame(pedido); cancelAnimationFrame(inercia); };
  }, []);

  const mueve = (s: 1 | -1) => riel.current?.scrollBy({ left: s * riel.current.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  return (
    <section className={e.perchero} aria-labelledby="perchero">
      <div className={e.cabeza}>
        <h2 id="perchero" className="t-2xl">{t.home.perchero}</h2>
        <div className={e.lado}>
          <p className="suave">{t.home.percheroTexto}</p>
          <div className={e.flechas}>
            <button type="button" onClick={() => mueve(-1)} aria-label={t.comun.anterior}><Icono de="izquierda" tam={26} /></button>
            <button type="button" onClick={() => mueve(1)} aria-label={t.comun.siguiente}><Icono de="derecha" tam={26} /></button>
          </div>
        </div>
      </div>
      <div ref={riel} className={e.riel} role="region" aria-labelledby="perchero" tabIndex={0}>
        <ul>
          {VESTIDOS.map((v) => (
            <li key={v.slug}>
              <div className={e.cuelga}>
                <span className={e.gancho} aria-hidden="true" />
                <Link href={ruta(lang, 'vestidos', `/${v.slug}`)} className={e.foto} draggable={false} tabIndex={-1} aria-hidden="true">
                  <ViewTransition name={`vestido-${v.slug}`} share="vestido" default="none">
                    <div className={e.marco}><FotoVestido slug={v.slug} color={v.colores[0]} alt="" sizes="(max-width: 700px) 68vw, 340px" /></div>
                  </ViewTransition>
                </Link>
                <Favorito slug={v.slug} nombre={v.nombre} />
                <h3 className="t-xl"><Link href={ruta(lang, 'vestidos', `/${v.slug}`)} aria-label={`${v.nombre}. ${altVestido(v, v.colores[0], 'front', lang, t)}`}>{v.nombre}</Link></h3>
                <p className="nota">{v.linea[lang]}</p>
                <Precio n={v.precio} nota={t.comun.muestra} clase={e.precio} />
              </div>
            </li>
          ))}
          <li className={e.final}><Link href={ruta(lang, 'vestidos')} className="etiqueta">{t.home.todos}</Link></li>
        </ul>
      </div>
      <p className={`nota ${e.pie}`}>{t.comun.ilustrativas}</p>
    </section>
  );
}
