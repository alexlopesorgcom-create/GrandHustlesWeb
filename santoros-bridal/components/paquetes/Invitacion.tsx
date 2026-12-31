'use client';

import { Cuenta } from '@/components/base/Cuenta';
import { useT } from '@/components/base/Textos';
import { Virgulilla } from '@/components/base/Virgulilla';
import { fechaLarga } from '@/lib/fechas';
import type { Diccionario } from '@/content/es';
import { con, dinero } from '@/lib/i18n';
import { importe, LISTA_SERVICIOS, saldo, SALONES, SERVICIOS, total, type Cotizacion } from '@/lib/paquetes';
import e from './paquetes.module.css';

/** Moño de dos cabos que cierra la invitación. */
function Cordon() {
  return (
    <svg viewBox="0 0 400 74" className={e.cordon} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <g fill="none" stroke="var(--hilo-dia)" strokeWidth="2.1" strokeLinecap="round">
        <path d="M-60 30C40 26 120 33 200 30S360 26 460 30M-60 34C40 30 120 37 200 34S360 30 460 34" />
        <path d="M200 31C176 4 140 3 139 20s36 20 61 12c25 8 62 5 61-12S224 4 200 31Z" />
        <path d="M197 33c-8 15-22 22-31 36M203 33c8 15 20 20 30 37" />
        <path d="M194 27c4-3 9-3 12 0s3 8 0 10-9 3-12 0-3-7 0-10Z" fill="var(--hilo-dia)" />
      </g>
    </svg>
  );
}

export const textoSaldo = (n: number, p: Diccionario['paquetes']) => (n === 0 ? p.justo : con(n > 0 ? p.queda : p.pasa, { x: dinero(Math.abs(n)) }));

/** La cotización, escrita como la invitación de la fiesta. */
export function Invitacion({ c }: { c: Cotizacion }) {
  const { t, lang } = useT();
  const p = t.paquetes;
  const suma = total(c);
  const resta = saldo(c);
  return (
    <article id="invitacion" className={e.invitacion} data-tono="dia" data-imprime="" aria-label={p.total}>
      <div className={e.arriba}>
        <Virgulilla ancho={58} />
        <p className="t-s">{p.invitacion}</p>
        <p className={e.nombre} data-largo={c.nombre.trim().length > 22 || undefined}>{c.nombre.trim() || p.sinNombre}</p>
        <p className={`t-l ${e.cuando}`}>{c.fecha ? fechaLarga(c.fecha, lang) : p.sinFecha}</p>
        <p className="t-s suave">{SALONES[c.salon][lang]}, {con(p.personas, { n: c.invitados })}</p>
      </div>
      <Cordon />
      <div className={e.abajo}>
        <ul className={e.partidas}>
          {LISTA_SERVICIOS.map((id) => {
            const on = c.servicios.includes(id);
            return (
              <li key={id} data-on={on || undefined} aria-hidden={!on}>
                <div><span>{SERVICIOS[id][lang]}</span><i /><span className="cifra">{dinero(importe(id, c.invitados, c.salon))}</span></div>
              </li>
            );
          })}
        </ul>
        {c.servicios.length ? (
          <div className={e.suma}>
            <p><span className="nota">{p.total}</span><span className="t-2xl"><Cuenta n={suma} /></span></p>
            <p className="nota cifra">{con(p.porPersona, { x: dinero(Math.round(suma / c.invitados)) })}</p>
            {resta !== null && c.presupuesto && (
              <p className={e.saldo} data-pasa={resta < 0 || undefined}>
                <i aria-hidden="true" style={{ '--v': Math.min(1, suma / c.presupuesto) } as React.CSSProperties} />
                <span className="nota cifra">{con(p.de, { x: dinero(c.presupuesto) })}</span>
                <span className="t-s cifra">{textoSaldo(resta, p)}</span>
              </p>
            )}
          </div>
        ) : <p className={`suave ${e.nada}`}>{p.nada}</p>}
        <p className={`nota ${e.demo}`}>{p.demo}</p>
      </div>
    </article>
  );
}
