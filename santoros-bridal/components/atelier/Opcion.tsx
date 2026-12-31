'use client';

import type { ReactNode } from 'react';
import { PuntoCruz } from '@/components/base/Muestra';
import e from './atelier.module.css';

/** Opción con dibujo de patrón: una entre varias. */
export function Opcion({ nombre, activo, alElegir, children }: { nombre: string; activo: boolean; alElegir: () => void; children: ReactNode }) {
  return (
    <button type="button" role="radio" aria-checked={activo} tabIndex={activo ? 0 : -1} onClick={alElegir} className={e.opcion}>
      <span className={e.papel}>{children}{activo && <PuntoCruz />}</span>
      <span>{nombre}</span>
    </button>
  );
}
