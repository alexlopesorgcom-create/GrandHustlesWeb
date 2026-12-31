'use client';

import { COLORES, type Color } from '@/lib/colores';
import { useT } from './Textos';
import e from './muestra.module.css';

/** Punto de cruz: la marca de «elegido» en todo el sitio. */
export function PuntoCruz() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={e.cruz}>
      <path d="m3 3 10 10M13 3 3 13" />
    </svg>
  );
}

interface Props {
  color: Color;
  activo: boolean;
  alElegir: () => void;
  tam?: 'chica' | 'media' | 'grande';
  /** Uno entre varios (radio) o varios a la vez (botón pulsado). */
  modo?: 'radio' | 'pulsado';
  etiqueta?: string;
  conNombre?: boolean;
}

/** Muestra de tela con borde picoteado, como las del muestrario. */
export function Muestra({ color, activo, alElegir, tam = 'media', modo = 'pulsado', etiqueta, conNombre }: Props) {
  const { lang } = useT();
  const c = COLORES[color];
  const aria = modo === 'radio' ? { role: 'radio', 'aria-checked': activo, tabIndex: activo ? 0 : -1 } : { 'aria-pressed': activo };
  return (
    <button type="button" {...aria} aria-label={etiqueta ?? c[lang]} title={c[lang]} onClick={alElegir} className={`${e.muestra} ${e[tam]}`} style={{ '--color': c.hex } as React.CSSProperties}>
      <span className={e.pano} />
      {activo && tam !== 'chica' && <PuntoCruz />}
      {conNombre && <span className={e.nombre}>{c[lang]}</span>}
    </button>
  );
}
