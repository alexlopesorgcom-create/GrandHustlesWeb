'use client';

import type { KeyboardEvent, ReactNode } from 'react';

const PASO: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Grupo de opciones excluyentes: las flechas eligen y Tab entra y sale de una vez. */
export function Radios({ de, clase, children }: { de: string; clase?: string; children: ReactNode }) {
  const teclas = (ev: KeyboardEvent<HTMLDivElement>) => {
    const paso = PASO[ev.key];
    const lista = [...ev.currentTarget.querySelectorAll<HTMLElement>('[role=radio]')];
    const i = lista.indexOf(ev.target as HTMLElement);
    if (!paso || i < 0) return;
    ev.preventDefault();
    const sig = lista[(i + paso + lista.length) % lista.length]!;
    sig.focus();
    sig.click();
  };
  return <div role="radiogroup" aria-labelledby={de} className={clase} onKeyDown={teclas}>{children}</div>;
}
