'use client';

import Link from 'next/link';
import { Hebra } from '@/components/base/Virgulilla';
import { useT } from '@/components/base/Textos';
import { ruta } from '@/lib/rutas';
import e from './noexiste.module.css';

/** El gancho vacío, todavía en movimiento. */
export function NoExiste() {
  const { t, lang } = useT();
  return (
    <div className={e.todo}>
      <svg viewBox="0 0 1440 460" className={e.barra} aria-hidden="true" preserveAspectRatio="xMaxYMin slice">
        <Hebra d="M-20 60C320 84 1120 84 1460 60" grosor={3} />
        <g className={e.gancho}>
          <Hebra d="M1176 80c0-26-34-24-34-2 0 18 26 20 28 42v24L1008 228c-15 8-9 24 8 24h308c17 0 23-16 8-24L1170 144" grosor={3.4} />
        </g>
      </svg>
      <div>
        <h1 className="t-3xl">{t.noexiste.titulo}</h1>
        <p className="t-l suave">{t.noexiste.texto}</p>
        <Link href={ruta(lang, 'vestidos')} className="etiqueta">{t.noexiste.volver}</Link>
      </div>
    </div>
  );
}
