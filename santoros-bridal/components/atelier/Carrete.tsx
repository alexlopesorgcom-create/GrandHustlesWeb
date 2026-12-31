'use client';

import { useT } from '@/components/base/Textos';
import { HILOS, type Hilo } from '@/lib/atelier';
import e from './carrete.module.css';

/** Carrete de hilo para elegir el color del bordado. */
export function Carrete({ hilo, activo, alElegir }: { hilo: Hilo; activo: boolean; alElegir: () => void }) {
  const { lang } = useT();
  const h = HILOS[hilo];
  return (
    <button type="button" role="radio" aria-checked={activo} tabIndex={activo ? 0 : -1} className={e.carrete} onClick={alElegir} style={{ '--color': h.hex } as React.CSSProperties}>
      <svg viewBox="0 0 40 48" width={40} height={48} aria-hidden="true">
        <path d="M6 5h28l-3 5H9zM6 43h28l-3-5H9z" fill="#8a6a44" />
        <path d="M6 5h28v-2H6zM6 43h28v2H6z" fill="#6d5133" />
        <rect x="9" y="10" width="22" height="28" fill="var(--color)" />
        <path d="M9 12.500 31 11M9 15.500 31 14M9 18.500 31 17M9 21.500 31 20M9 24.500 31 23M9 27.500 31 26M9 30.500 31 29M9 33.500 31 32M9 36.500 31 35" stroke="#1c1207" strokeOpacity=".24" strokeWidth=".9" />
        <rect x="11.500" y="10" width="4" height="28" fill="#fff" opacity=".28" />
        <path className={e.cabo} d="M31 34c5 0 6 6 2 8s-6 4-1 5" fill="none" stroke="var(--color)" strokeWidth="1.600" strokeLinecap="round" />
      </svg>
      <span>{h[lang]}</span>
    </button>
  );
}
