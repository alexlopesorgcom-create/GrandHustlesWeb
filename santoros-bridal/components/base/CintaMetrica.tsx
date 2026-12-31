'use client';

import { useRef, type KeyboardEvent } from 'react';
import { TALLAS, type Talla } from '@/lib/catalogo';
import e from './cintaMetrica.module.css';

interface Props {
  etiqueta: string;
  activas: readonly Talla[];
  alElegir: (t: Talla) => void;
  modo?: 'radio' | 'pulsado';
  /** Texto para la talla que no se puede elegir. */
  agotada?: { es: (t: Talla) => boolean; texto: string };
}

/** Cinta métrica: las tallas se leen y se eligen como en el taller. */
export function CintaMetrica({ etiqueta, activas, alElegir, modo = 'pulsado', agotada }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const radio = modo === 'radio';
  const foco = radio ? (activas[0] ?? TALLAS.find((t) => !agotada?.es(t)) ?? TALLAS[0]) : null;

  // Patrón de radios: las flechas recorren la cinta y Tab entra y sale de una vez.
  const teclas = (ev: KeyboardEvent) => {
    if (!radio) return;
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
    if (!paso) return;
    ev.preventDefault();
    const libres = TALLAS.filter((t) => !agotada?.es(t));
    const i = libres.indexOf(Number((ev.target as HTMLElement).dataset.talla) as Talla);
    const sig = libres[(i + paso + libres.length) % libres.length];
    if (sig === undefined) return;
    alElegir(sig);
    caja.current?.querySelector<HTMLElement>(`[data-talla='${sig}']`)?.focus();
  };

  return (
    <div className={e.marco}>
      <div ref={caja} role={radio ? 'radiogroup' : 'group'} aria-label={etiqueta} className={e.cinta} onKeyDown={teclas}>
        {TALLAS.map((t) => {
          const on = activas.includes(t);
          const no = agotada?.es(t) ?? false;
          return (
            <button
              key={t} type="button" data-talla={t} className={e.talla} data-no={no || undefined}
              {...(radio ? { role: 'radio', 'aria-checked': on, tabIndex: t === foco ? 0 : -1 } : { 'aria-pressed': on })}
              aria-disabled={no || undefined} aria-label={no ? `${t}, ${agotada!.texto}` : String(t)}
              onClick={() => !no && alElegir(t)}
            >
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}
