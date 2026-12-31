import { ViewTransition, type ReactNode } from 'react';

/** Contenido de una página, con su tono de luz y su entrada. */
export function Pagina({ tono = 'dia', sinEncaje, clase, children }: { tono?: 'dia' | 'noche'; /** Llega hasta el pie: el encaje taparía sus controles. */ sinEncaje?: boolean; clase?: string; children: ReactNode }) {
  return (
    <ViewTransition enter="pagina-entra" exit="pagina-sale" default="none">
      <main id="contenido" tabIndex={-1} data-tono={tono} data-sin-encaje={sinEncaje || undefined} className={clase}>{children}</main>
    </ViewTransition>
  );
}
