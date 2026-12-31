'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icono } from './Icono';
import { useT } from './Textos';
import e from './dialogo.module.css';

interface Props {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  /** Título visible o solo para lectores de pantalla. */
  tituloOculto?: boolean;
  tipo?: 'lado' | 'hoja' | 'centro' | 'pantalla';
  tono?: 'dia' | 'noche';
  children: ReactNode;
  pie?: ReactNode;
  clase?: string;
}

/**
 * Diálogo nativo: el navegador se encarga del foco, de Escape y de volver inerte el fondo.
 * Siempre empieza por debajo de la franja de SHINOVARE, que queda a la vista.
 */
export function Dialogo({ abierto, alCerrar, titulo, tituloOculto, tipo = 'lado', tono = 'dia', children, pie, clase }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = useT();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) {
      const raiz = document.documentElement;
      if (!document.querySelector('dialog[open]')) raiz.style.setProperty('--barra', `${innerWidth - raiz.clientWidth}px`);
      d.showModal();
    }
    if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={ref} aria-labelledby={id} data-tono={tono} className={`${e.dialogo} ${e[tipo]} ${clase ?? ''}`}
      onClose={(ev) => ev.target === ev.currentTarget && abierto && alCerrar()}
      onPointerDown={(ev) => {
        // Pulsar fuera del contenido cierra; arrastrar una selección hasta fuera, no.
        if (ev.target === ref.current) alCerrar();
      }}
    >
      <div className={e.caja}>
        <header className={tituloOculto ? e.sinTitulo : e.titulo}>
          <h2 id={id} className={tituloOculto ? 'oculto-visual' : 't-xl'}>{titulo}</h2>
          <button type="button" className={e.cerrar} onClick={alCerrar} aria-label={t.comun.cerrar}>
            <Icono de="cerrar" tam={26} />
          </button>
        </header>
        <div className={e.cuerpo}>{children}</div>
        {pie && <footer className={e.pie}>{pie}</footer>}
      </div>
    </dialog>
  );
}
