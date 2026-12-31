'use client';

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { FotoVestido } from '@/components/base/Foto';
import { useT } from '@/components/base/Textos';
import { altVestido } from '@/components/catalogo/textos';
import type { Vestido, Vista } from '@/lib/catalogo';
import type { Color } from '@/lib/colores';
import e from './escenario.module.css';

/** Punto del vestido hacia el que viaja la cámara para llegar a cada detalle. */
const DETALLE: Partial<Record<Vista, { origen: string; zoom: number }>> = {
  bod: { origen: '50% 33%', zoom: 2.7 },
  hem: { origen: '46% 84%', zoom: 3.2 },
};
const CURVA = 'cubic-bezier(.45, 0, .1, 1)';

/**
 * Una fotografía a la vez. Al pasar del vestido completo a un detalle, la cámara se acerca
 * al punto exacto y la imagen se funde con el primer plano; al volver, se aleja.
 */
export function Escenario({ v, color, vista, sizes, prioridad, children }: { v: Vestido; color: Color; vista: Vista; sizes: string; prioridad?: boolean; children?: ReactNode }) {
  const { t, lang } = useT();
  const clave = `${color}-${vista}`;
  const [actual, setActual] = useState({ color, vista, clave });
  const [previa, setPrevia] = useState<typeof actual | null>(null);
  const entra = useRef<HTMLDivElement>(null);
  const sale = useRef<HTMLDivElement>(null);

  if (clave !== actual.clave) {
    setPrevia(actual);
    setActual({ color, vista, clave });
  }

  useLayoutEffect(() => {
    const a = entra.current, b = sale.current;
    if (!a || !b || !previa) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = requestAnimationFrame(() => setPrevia(null));
      return () => cancelAnimationFrame(id);
    }
    let sigue = true;
    const img = a.querySelector('img');
    const va = DETALLE[actual.vista], viene = DETALLE[previa.vista];
    const op = { duration: 950, easing: CURVA, fill: 'both' as const };
    const animaciones: Animation[] = [];
    a.style.opacity = '0';
    const listo = () => {
      if (!sigue) return;
      a.style.opacity = '';
      if (actual.color !== previa.color) {
        animaciones.push(a.animate([{ opacity: 0 }, { opacity: 1 }], { ...op, duration: 600 }));
      } else if (va && !viene) {
        b.style.transformOrigin = a.style.transformOrigin = va.origen;
        animaciones.push(
          b.animate([{ transform: 'scale(1)' }, { transform: `scale(${va.zoom})` }], op),
          a.animate([{ opacity: 0, transform: 'scale(.72)' }, { opacity: 0, transform: 'scale(.8)', offset: .3 }, { opacity: 1, transform: 'scale(1)' }], op),
        );
      } else if (viene && !va) {
        b.style.transformOrigin = '50% 50%';
        a.style.transformOrigin = viene.origen;
        animaciones.push(
          b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.7)' }], op),
          a.animate([{ opacity: 0, transform: `scale(${viene.zoom})` }, { opacity: 1, transform: `scale(${1 + (viene.zoom - 1) * .35})`, offset: .55 }, { opacity: 1, transform: 'scale(1)' }], op),
        );
      } else {
        // Entre vistas del mismo tamaño, el vestido gira: se estrecha una y se abre la otra.
        const giro = !va;
        animaciones.push(
          b.animate([{ transform: 'none', opacity: 1 }, { transform: giro ? 'scaleX(.9)' : 'scale(1.12)', opacity: giro ? 1 : 1 }], { ...op, duration: 750 }),
          a.animate([{ opacity: 0, transform: giro ? 'scaleX(1.08)' : 'scale(.94)' }, { opacity: 1, transform: 'none' }], { ...op, duration: 750 }),
        );
      }
      void Promise.allSettled(animaciones.map((x) => x.finished)).then(() => sigue && setPrevia(null));
    };
    if (img && !img.complete) img.decode().then(listo, listo);
    else listo();
    return () => {
      sigue = false;
      animaciones.forEach((x) => x.cancel());
    };
  }, [actual, previa]);

  return (
    <div className={e.escenario}>
      {previa && <div ref={sale} key={`s-${previa.clave}`} className={e.capa} aria-hidden="true"><FotoVestido slug={v.slug} color={previa.color} vista={previa.vista} alt="" sizes={sizes} prioridad /></div>}
      <div ref={entra} key={actual.clave} className={e.capa}>
        <FotoVestido slug={v.slug} color={actual.color} vista={actual.vista} alt={altVestido(v, actual.color, actual.vista, lang, t)} sizes={sizes} prioridad={prioridad ?? true} />
      </div>
      {children}
    </div>
  );
}
