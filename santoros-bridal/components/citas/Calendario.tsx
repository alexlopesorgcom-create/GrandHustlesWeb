'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { Icono } from '@/components/base/Icono';
import { useT } from '@/components/base/Textos';
import { clave, deClave, fechaLarga, horasLibres, mesDe, nombreMes, rejilla, sumaDias } from '@/lib/fechas';
import { con } from '@/lib/i18n';
import e from './citas.module.css';

const MESES = 6;

/** Calendario mensual. Las puntadas bajo cada día son las horas libres que quedan. */
export function Calendario({ valor, ocupadas, alElegir }: { valor: string | null; ocupadas: string[]; alElegir: (k: string) => void }) {
  const { t, lang } = useT();
  const c = t.citas;
  const [hoy] = useState(() => new Date());
  const primero = clave(sumaDias(hoy, 1)), ultimo = clave(sumaDias(mesDe(hoy, MESES), -1));
  const [mes, setMes] = useState(() => mesDe(valor ? deClave(valor) : sumaDias(hoy, 1)));
  const tabla = useRef<HTMLTableElement>(null);
  const dias = rejilla(mes);
  const semanas = Array.from({ length: dias.length / 7 }, (_, i) => dias.slice(i * 7, i * 7 + 7));
  const libres = (k: string) => (k < primero || k > ultimo ? 0 : horasLibres(k, ocupadas).length);
  const delMes = dias.filter((d) => d.getMonth() === mes.getMonth()).map(clave);
  const entrada = valor && delMes.includes(valor) ? valor : delMes.find((k) => libres(k) > 0);

  const teclas = (ev: KeyboardEvent<HTMLTableElement>) => {
    const k = (ev.target as HTMLElement).dataset.dia;
    const paso = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[ev.key];
    if (!k || !paso) return;
    ev.preventDefault();
    // Salta los días sin horas y cambia de mes si hace falta.
    let d = deClave(k), sig = '';
    do { d = sumaDias(d, paso); sig = clave(d); } while (sig >= primero && sig <= ultimo && !libres(sig));
    if (sig < primero || sig > ultimo) return;
    if (d.getMonth() !== mes.getMonth()) setMes(mesDe(d));
    requestAnimationFrame(() => tabla.current?.querySelector<HTMLElement>(`[data-dia='${sig}']`)?.focus());
  };

  return (
    <div className={e.calendario}>
      <div className={e.mes}>
        <p className="t-xl" aria-live="polite">{nombreMes(mes, lang)}</p>
        <button type="button" onClick={() => setMes(mesDe(mes, -1))} disabled={mes <= mesDe(hoy)} aria-label={c.mesPrevio}><Icono de="izquierda" tam={24} /></button>
        <button type="button" onClick={() => setMes(mesDe(mes, 1))} disabled={mes >= mesDe(hoy, MESES - 1)} aria-label={c.mesSiguiente}><Icono de="derecha" tam={24} /></button>
      </div>
      <table ref={tabla} onKeyDown={teclas}>
        <caption className="oculto-visual">{nombreMes(mes, lang)}</caption>
        <thead><tr>{c.dias.map((d, i) => <th key={i} scope="col" abbr={c.diasLargos[i]}>{d}</th>)}</tr></thead>
        <tbody>
          {semanas.map((s) => (
            <tr key={clave(s[0]!)}>
              {s.map((d) => {
                const k = clave(d);
                if (d.getMonth() !== mes.getMonth()) return <td key={k} />;
                const n = libres(k);
                return (
                  <td key={k}>
                    <button
                      type="button" data-dia={k} disabled={!n} aria-pressed={valor === k} tabIndex={k === entrada ? 0 : -1}
                      aria-label={`${fechaLarga(k, lang)}, ${n ? con(c.libres, { n }) : c.sin}`} onClick={() => alElegir(k)}
                    >
                      <span>{d.getDate()}</span>
                      <i aria-hidden="true" style={{ '--n': n } as React.CSSProperties} />
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
