'use client';

import type { ReactNode } from 'react';
import { PuntoCruz } from './Muestra';
import e from './casilla.module.css';

/** Casilla bordada: se marca con un punto de cruz. */
export function Casilla({ nombre, detalle, activo, alCambiar }: { nombre: ReactNode; detalle?: ReactNode; activo: boolean; alCambiar: () => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={activo} onClick={alCambiar} className={e.casilla}>
      <span className={e.cuadro}>{activo && <PuntoCruz />}</span>
      <span className={e.texto}>{nombre}</span>
      {detalle && <span className={e.detalle}>{detalle}</span>}
    </button>
  );
}
