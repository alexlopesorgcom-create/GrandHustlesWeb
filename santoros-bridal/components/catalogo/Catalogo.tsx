'use client';

import { startTransition, useEffect, useRef, useState, ViewTransition } from 'react';
import { Dialogo } from '@/components/base/Dialogo';
import { Icono } from '@/components/base/Icono';
import { useT } from '@/components/base/Textos';
import { useExistencia } from '@/lib/almacen';
import { filtrar, VESTIDOS, type Orden } from '@/lib/catalogo';
import { ponerConsulta, useConsulta } from '@/lib/consulta';
import { aBusqueda, cuantos, disposicion, leerBusqueda, SIN_FILTROS, tamanos, type Busqueda } from '@/lib/filtros';
import { con } from '@/lib/i18n';
import { Controles } from './Controles';
import { Tarjeta } from './Tarjeta';
import e from './catalogo.module.css';

export function Catalogo() {
  const { t } = useT();
  const existencia = useExistencia();
  const consulta = useConsulta();
  /** Lo que marcan los controles: responde en el acto. */
  const [b, setB] = useState<Busqueda>(SIN_FILTROS);
  /** Lo que enseña la cuadrícula: llega un instante después, con la animación. */
  const [mostrada, setMostrada] = useState<Busqueda>(SIN_FILTROS);
  const [vista, setVista] = useState('');
  const [panel, setPanel] = useState(false);
  const controles = useRef<HTMLDivElement>(null);
  const flota = useRef<HTMLDivElement>(null);

  // La dirección manda cuando cambia desde fuera (enlace, atrás, carga directa).
  if (consulta !== vista) {
    setVista(consulta);
    if (consulta !== aBusqueda(b)) {
      const n = leerBusqueda(consulta);
      setB(n);
      setMostrada(n);
    }
  }
  const cambia = (n: Busqueda) => {
    setB(n);
    // Con el panel encima no hay nada que animar: la cuadrícula cambia debajo, en el acto.
    if (panel) setMostrada(n);
    else startTransition(() => setMostrada(n));
    ponerConsulta(aBusqueda(n));
  };

  // El botón flotante aparece cuando los filtros quedan fuera de la vista.
  useEffect(() => {
    const c = controles.current;
    if (!c) return;
    const io = new IntersectionObserver(([x]) => flota.current?.toggleAttribute('data-visible', !x!.isIntersecting));
    io.observe(c);
    return () => io.disconnect();
  }, []);

  const lista = filtrar(VESTIDOS, mostrada, mostrada.orden, existencia);
  const huecos = disposicion(lista.length);
  const n = cuantos(b);
  const total = lista.length === 1 ? t.catalogo.uno : con(t.catalogo.varios, { n: lista.length });
  const pedido = mostrada.colores.length ? mostrada.colores : null;

  return (
    <>
      <div className={e.enLinea} ref={controles}><Controles b={b} cambia={cambia} id="en-linea" /></div>
      <div className={e.barra}>
        <p role="status" className="t-l">{total}</p>
        <p className={`nota ${e.aviso}`}>{t.comun.ilustrativas}</p>
        {n > 0 && <button type="button" className="hilo" onClick={() => cambia({ ...SIN_FILTROS, orden: b.orden })}>{t.catalogo.limpiar}</button>}
        <label className={e.orden}>
          <span>{t.catalogo.orden}</span>
          <select value={b.orden} onChange={(ev) => cambia({ ...b, orden: ev.target.value as Orden })}>
            {(['coleccion', 'menor', 'mayor'] as const).map((o) => <option key={o} value={o}>{t.catalogo.ordenes[o]}</option>)}
          </select>
        </label>
      </div>

      {lista.length ? (
        <ul className={e.rejilla}>
          {lista.map((v, i) => {
            const h = huecos[i]!;
            return (
              <ViewTransition key={v.slug} default="none" update="reacomoda" enter="aparece" exit="desaparece">
                <li data-col={h.col} data-grande={h.grande} data-ancho={h.ancho || undefined} style={{ '--fila': h.fila } as React.CSSProperties}>
                  <Tarjeta v={v} color={pedido?.find((c) => v.colores.includes(c))} prioridad={i < 2}
                    sizes={tamanos(h)} />
                </li>
              </ViewTransition>
            );
          })}
        </ul>
      ) : (
        <div className={e.vacio}>
          <h2 className="t-xl">{t.catalogo.vacio}</h2>
          <p className="suave">{t.catalogo.vacioTexto}</p>
          <button type="button" className="etiqueta" onClick={() => cambia({ ...SIN_FILTROS, orden: b.orden })}>{t.catalogo.limpiar}</button>
        </div>
      )}

      <div ref={flota} className={e.flota} data-flotante="">
        <button type="button" className="etiqueta" onClick={() => setPanel(true)} aria-haspopup="dialog">
          <Icono de="filtros" tam={20} />{t.catalogo.filtros}{n > 0 && ` (${n})`}
        </button>
      </div>
      <Dialogo
        abierto={panel} alCerrar={() => setPanel(false)} titulo={t.catalogo.filtros} clase={e.panel}
        pie={
          <div className="acciones">
            <button type="button" className="etiqueta" onClick={() => setPanel(false)}>{con(t.catalogo.aplicar, { n: total })}</button>
            {n > 0 && <button type="button" className="hilo" onClick={() => cambia({ ...SIN_FILTROS, orden: b.orden })}>{t.catalogo.limpiar}</button>}
          </div>
        }
      >
        <Controles b={b} cambia={cambia} id="panel" />
      </Dialogo>
    </>
  );
}
