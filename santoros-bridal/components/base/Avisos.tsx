'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { quitarAviso, useInterfaz } from '@/lib/interfaz';
import e from './avisos.module.css';

/** Un aviso a la vez, cosido abajo. Va en la capa superior para verse también sobre los diálogos. */
export function Avisos() {
  const { aviso } = useInterfaz();
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = caja.current;
    if (!c || !aviso || aviso.soloVoz) return;
    // Sin popover (Safari 16) el aviso se ve igual; solo pierde el sitio sobre los diálogos.
    const capa = 'showPopover' in c;
    if (capa && c.matches(':popover-open')) c.hidePopover();
    if (capa) c.showPopover();
    const id = setTimeout(() => quitarAviso(aviso.id), aviso.accion ? 6500 : 3600);
    return () => {
      clearTimeout(id);
      if (capa && c.matches(':popover-open')) c.hidePopover();
    };
  }, [aviso]);

  return (
    <>
      <div role="status" aria-live="polite" className="oculto-visual">{aviso?.texto}</div>
      <div ref={caja} popover="manual" className={e.aviso} data-tono="noche" data-capa="aviso">
        {aviso && !aviso.soloVoz && (
          <>
            <span>{aviso.texto}</span>
            {aviso.accion?.href && <Link href={aviso.accion.href} className="hilo" onClick={() => quitarAviso(aviso.id)}>{aviso.accion.texto}</Link>}
            {aviso.accion?.alPulsar && (
              <button type="button" className="hilo" onClick={() => { aviso.accion?.alPulsar?.(); quitarAviso(aviso.id); }}>{aviso.accion.texto}</button>
            )}
          </>
        )}
      </div>
    </>
  );
}
