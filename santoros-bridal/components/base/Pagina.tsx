import { ViewTransition, type ReactNode } from 'react';

/** Contenido de una página, con su tono de luz y su entrada. */
export function Pagina({ tono = 'dia', clase, children }: { tono?: 'dia' | 'noche'; clase?: string; children: ReactNode }) {
  return (
    <ViewTransition enter="pagina-entra" exit="pagina-sale" default="none">
      <main id="contenido" tabIndex={-1} data-tono={tono} className={clase}>{children}</main>
    </ViewTransition>
  );
}
