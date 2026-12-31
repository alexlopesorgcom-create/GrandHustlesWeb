'use client';

import { useState } from 'react';
import { Icono } from '@/components/base/Icono';
import { useT } from '@/components/base/Textos';
import type { Cita, EstadoCita } from '@/lib/almacen';
import { vestido } from '@/lib/catalogo';
import { clave, fechaCorta, hora, sumaDias } from '@/lib/fechas';
import { con } from '@/lib/i18n';
import { avisar } from '@/lib/interfaz';
import { lunesDe } from '@/lib/semillas';
import { ponerEstado, useCitas, useHoy } from './datos';
import e from './panel.module.css';

export function Citas() {
  const hoy = useHoy();
  return hoy ? <Contenido hoy={hoy} /> : <div className={e.espera} />;
}

function Contenido({ hoy }: { hoy: Date }) {
  const { t, lang } = useT();
  const p = t.panel;
  const citas = useCitas(hoy);
  // Si hay una cita hecha en esta demo, la agenda se abre en su semana.
  const propia = citas.find((c) => c.propia && c.estado !== 'cancelada' && c.fecha >= clave(hoy));
  const [semanas, setSemanas] = useState(() => (propia ? Math.round((lunesDe(new Date(`${propia.fecha}T12:00`)).getTime() - lunesDe(hoy).getTime()) / 6048e5) : 0));
  const lunes = sumaDias(lunesDe(hoy), semanas * 7);
  const k = clave(hoy);
  const dias = Array.from({ length: 7 }, (_, i) => clave(sumaDias(lunes, i)));
  const poner = (c: Cita, a: EstadoCita) => {
    const antes = c.estado;
    ponerEstado('citas', c.id, a);
    avisar(con(p.cambiado, { x: c.nombre, e: p.estadosCita[a] }), { texto: t.comun.deshacer, alPulsar: () => ponerEstado('citas', c.id, antes) });
  };
  return (
    <>
      <header className={e.cabeza}>
        <h1 className="t-2xl">{p.secciones.citas}</h1>
        <div className={e.semana}>
          <p aria-live="polite">{con(p.semanaDe, { a: fechaCorta(dias[0]!, lang), b: fechaCorta(dias[6]!, lang) })}</p>
          <button type="button" onClick={() => setSemanas(semanas - 1)} disabled={semanas <= -2} aria-label={p.semanaPrevia}><Icono de="izquierda" tam={24} /></button>
          <button type="button" onClick={() => setSemanas(semanas + 1)} disabled={semanas >= 5} aria-label={p.semanaSiguiente}><Icono de="derecha" tam={24} /></button>
          {semanas !== 0 && <button type="button" className="hilo" onClick={() => setSemanas(0)}>{p.irHoy}</button>}
        </div>
      </header>
      <ol className={e.dias}>
        {dias.map((d, i) => {
          const suyas = citas.filter((c) => c.fecha === d);
          return (
            <li key={d} data-hoy={d === k || undefined} data-pasado={d < k || undefined}>
              <h2><span>{t.citas.diasLargos[i]}</span><span className="cifra">{Number(d.slice(8))}</span></h2>
              {suyas.length ? (
                <ul>
                  {suyas.map((c) => {
                    const v = c.vestido && vestido(c.vestido);
                    return (
                      <li key={c.id} className={e.cita} data-e={c.estado}>
                        <p className="cifra">{hora(c.hora, lang)}</p>
                        <p>{c.nombre}{c.propia && <span className={e.tuyo}>{p.tuyo}</span>}</p>
                        <p className="nota">{t.citas.motivos[c.motivo].t}{v && `, ${v.nombre}`}{c.vestido === 'diseno' && `, ${t.atelier.nombre.toLowerCase()}`}</p>
                        <p className="nota">{p.estadosCita[c.estado]}</p>
                        {c.telefono && <p className="nota cifra">{con(p.telefono, { n: c.telefono })}</p>}
                        {c.notas && <p className={e.citaNota}>{c.notas}</p>}
                        {d >= k && c.estado !== 'cancelada' && (
                          <p className={e.citaBotones}>
                            {c.estado === 'pendiente' && <button type="button" className="hilo" onClick={() => poner(c, 'confirmada')} aria-label={`${p.confirmarCita}: ${c.nombre}`}>{p.confirmarCita}</button>}
                            <button type="button" className="hilo" onClick={() => poner(c, 'cancelada')} aria-label={`${p.cancelarCita}: ${c.nombre}`}>{p.cancelarCita}</button>
                          </p>
                        )}
                        {d >= k && c.estado === 'cancelada' && <p className={e.citaBotones}><button type="button" className="hilo" onClick={() => poner(c, 'pendiente')} aria-label={`${p.restaurar}: ${c.nombre}`}>{p.restaurar}</button></p>}
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="nota">{p.sinCitas}</p>}
            </li>
          );
        })}
      </ol>
    </>
  );
}
