'use client';

import { useT } from '@/components/base/Textos';
import type { CotizacionGuardada } from '@/lib/almacen';
import { textoSaldo } from '@/components/paquetes/Invitacion';
import { fechaCorta, fechaLarga } from '@/lib/fechas';
import { con, dinero } from '@/lib/i18n';
import { avisar } from '@/lib/interfaz';
import { SALONES, SERVICIOS } from '@/lib/paquetes';
import { ponerEstado, useCotizaciones, useHoy } from './datos';
import e from './panel.module.css';

export function Cotizaciones() {
  const hoy = useHoy();
  return hoy ? <Contenido hoy={hoy} /> : <div className={e.espera} />;
}

function Contenido({ hoy }: { hoy: Date }) {
  const { t, lang } = useT();
  const p = t.panel;
  const lista = useCotizaciones(hoy);
  const poner = (c: CotizacionGuardada, a: CotizacionGuardada['estado']) => {
    const antes = c.estado;
    ponerEstado('cotizaciones', c.id, a);
    avisar(con(p.cambiado, { x: c.nombre, e: p.estadosCot[a] }), { texto: t.comun.deshacer, alPulsar: () => ponerEstado('cotizaciones', c.id, antes) });
  };
  return (
    <>
      <header className={e.cabeza}><h1 className="t-2xl">{p.secciones.cotizaciones}</h1></header>
      <ul className={e.cotizaciones}>
        {lista.map((c) => (
          <li key={c.id} data-propia={c.propia || undefined}>
            <p className={e.cotArriba}><span className="nota cifra">{c.id}, {con(p.creada, { f: fechaCorta(c.creada, lang) }).toLowerCase()}</span><span className={e.estado} data-e={c.estado}>{p.estadosCot[c.estado]}</span></p>
            <h2>{c.nombre}</h2>
            {c.propia && <p className={e.tuyo}>{p.tuyo}</p>}
            <p className={`t-s ${e.mayuscula}`}>{c.fecha ? fechaLarga(c.fecha, lang) : t.paquetes.sinFecha}</p>
            <p className="t-s suave">{SALONES[c.salon][lang]}, {con(p.invitados, { n: c.invitados })}</p>
            <p className="nota">{c.servicios.map((s) => SERVICIOS[s][lang]).join(', ')}</p>
            <p className={e.cotTotal}><span className="nota">{t.paquetes.total}</span><span className="t-xl cifra">{dinero(c.total)}</span></p>
            {!!c.presupuesto && <p className={e.cotSaldo} data-pasa={c.total > c.presupuesto || undefined}><span className="nota cifra">{con(t.paquetes.de, { x: dinero(c.presupuesto) })}</span><span className="t-s cifra">{textoSaldo(c.presupuesto - c.total, t.paquetes)}</span></p>}
            {c.estado !== 'aceptada' && (
              <button type="button" className="hilo" onClick={() => poner(c, c.estado === 'nueva' ? 'enviada' : 'aceptada')} aria-label={`${c.estado === 'nueva' ? p.enviar : p.aceptar}: ${c.nombre}`}>{c.estado === 'nueva' ? p.enviar : p.aceptar}</button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
