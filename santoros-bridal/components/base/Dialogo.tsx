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
  /** Vive en el marco de la tienda, no en la página: al navegar sigue puesto y se retira sobre la nueva. */
  marco?: boolean;
}

/**
 * Diálogo nativo: el navegador se encarga del foco, de Escape y de volver inerte el fondo.
 * Siempre empieza por debajo de la franja de SHINOVARE, que queda a la vista.
 * Un enlace a otra página no lo cierra: espera a que llegue, para que no asome la anterior.
 */
export function Dialogo({ abierto, alCerrar, titulo, tituloOculto, tipo = 'lado', tono = 'dia', children, pie, clase, marco }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { t } = useT();

  useEffect(() => {
    const d = ref.current;
    if (!d || !abierto) return;
    const raiz = document.documentElement;
    if (!document.querySelector('dialog[open]')) raiz.style.setProperty('--barra', `${innerWidth - raiz.clientWidth}px`);
    if (!d.open) d.showModal();
    raiz.dataset.dialogo = marco ? 'marco' : 'pagina';
    return () => {
      d.close();
      // La marca dura lo que tarda en retirarse el diálogo, o en fundirse la página que lo traía.
      const pagina = document.getAnimations().filter((a) => a.effect instanceof KeyframeEffect && a.effect.pseudoElement?.startsWith('::view-transition'));
      void Promise.allSettled([...d.getAnimations(), ...pagina].map((a) => a.finished)).then(() => {
        if (!document.querySelector('dialog[open]')) delete raiz.dataset.dialogo;
      });
    };
  }, [abierto, marco]);

  return (
    <dialog
      ref={ref} aria-labelledby={id} data-tono={tono} className={`${e.dialogo} ${e[tipo]} ${clase ?? ''}`}
      onClose={(ev) => ev.target === ev.currentTarget && abierto && alCerrar()}
      onPointerDown={(ev) => {
        // Pulsar fuera del contenido cierra; arrastrar una selección hasta fuera, no.
        if (ev.target === ref.current) alCerrar();
      }}
      onClick={(ev) => {
        // El enlace a la página en la que ya se está no trae nada que esperar.
        if ((ev.target as Element).closest('a')?.pathname === location.pathname) alCerrar();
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
