'use client';

import { CintaMetrica } from '@/components/base/CintaMetrica';
import { Muestra } from '@/components/base/Muestra';
import { useT } from '@/components/base/Textos';
import { ESTILOS, type Estilo } from '@/lib/catalogo';
import { COLORES, LISTA_COLORES } from '@/lib/colores';
import type { Busqueda } from '@/lib/filtros';
import e from './catalogo.module.css';

const alterna = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);

/** Muestrario de telas, cinta métrica y estilos. Los mismos controles en la página y en el panel. */
export function Controles({ b, cambia, id }: { b: Busqueda; cambia: (b: Busqueda) => void; id: string }) {
  const { t, lang } = useT();
  return (
    <div className={e.controles}>
      <div role="group" aria-labelledby={`${id}-color`} className={e.color}>
        <h2 id={`${id}-color`} className={e.rotulo}>{t.catalogo.color}<span>{b.colores.map((c) => COLORES[c][lang]).join(', ')}</span></h2>
        <div className={e.muestrario}>
          {LISTA_COLORES.map((c) => <Muestra key={c} color={c} tam="grande" activo={b.colores.includes(c)} alElegir={() => cambia({ ...b, colores: alterna(b.colores, c) })} />)}
        </div>
      </div>
      <div className={e.talla}>
        <h2 className={e.rotulo}>{t.catalogo.talla}<span>{b.tallas.toSorted((x, y) => x - y).join(', ')}</span></h2>
        <CintaMetrica etiqueta={t.catalogo.talla} activas={b.tallas} alElegir={(x) => cambia({ ...b, tallas: alterna(b.tallas, x) })} />
        <p className="nota">{t.catalogo.tallaNota}</p>
      </div>
      <div role="group" aria-labelledby={`${id}-estilo`} className={e.estilo}>
        <h2 id={`${id}-estilo`} className={e.rotulo}>{t.catalogo.estilo}</h2>
        <div className={e.estilos}>
          {(Object.keys(ESTILOS) as Estilo[]).map((x) => (
            <button key={x} type="button" className="hilo" aria-pressed={b.estilos.includes(x)} onClick={() => cambia({ ...b, estilos: alterna(b.estilos, x) })}>{ESTILOS[x][lang]}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
