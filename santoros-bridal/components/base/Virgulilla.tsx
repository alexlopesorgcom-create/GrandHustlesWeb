import type { CSSProperties } from 'react';

/** Hilo de dos cabos: base dorada y brillo torcido encima. */
export function Hebra({ d, grosor = 2.2, clase }: { d: string; grosor?: number; clase?: string }) {
  return (
    <g fill="none" strokeLinecap="round" className={clase}>
      <path d={d} pathLength={1} stroke="var(--hilo)" strokeWidth={grosor} />
      <path d={d} stroke="#fff3d6" strokeOpacity=".5" strokeWidth={grosor * 0.42} strokeDasharray={`${grosor * 0.7} ${grosor * 1.5}`} />
    </g>
  );
}

/** La virgulilla de «quinceañera»: marca de la casa. */
export function Virgulilla({ clase, style, ancho = 64 }: { clase?: string; style?: CSSProperties; ancho?: number }) {
  return (
    <svg viewBox="0 0 64 20" width={ancho} height={(ancho * 20) / 64} aria-hidden="true" className={clase} style={{ overflow: 'visible', ...style }}>
      <Hebra d="M3 15C9 3 19 2 31 9s21 8 30-4" />
    </svg>
  );
}
