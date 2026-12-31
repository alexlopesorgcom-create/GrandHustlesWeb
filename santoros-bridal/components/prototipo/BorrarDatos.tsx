'use client';

import { useT } from '@/components/base/Textos';
import { reiniciar, useDemo } from '@/lib/almacen';
import { avisar } from '@/lib/interfaz';

/** Vacía lo guardado en este navegador. */
export function BorrarDatos() {
  const { t } = useT();
  const algo = useDemo((d) => [d.favoritos, d.disenos, d.bolsa, d.citas, d.pedidos, d.cotizaciones].some((l) => l.length) || Object.keys(d.existencias).length + Object.keys(d.estados).length > 0);
  return (
    <button type="button" className="etiqueta" aria-disabled={!algo} onClick={() => { reiniciar(); avisar(t.prototipo.borrado); }}>{t.prototipo.borrar}</button>
  );
}
