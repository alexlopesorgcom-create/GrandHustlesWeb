'use client';

import { useState } from 'react';
import { useT } from '@/components/base/Textos';
import { fechaCorta } from '@/lib/fechas';
import { con, dinero } from '@/lib/i18n';
import { marcas, type Semana } from '@/lib/semillas';
import e from './grafica.module.css';

const compacto = (n: number, conK: boolean) => (n === 0 ? '0' : conK ? `${n / 1000}K` : n.toLocaleString('en-US'));

/** Una serie, una tinta. La semana en curso va más clara porque aún no termina. */
export function Grafica({ semanas }: { semanas: Semana[] }) {
  const { t, lang } = useT();
  const p = t.panel;
  const [tabla, setTabla] = useState(false);
  const [i, setI] = useState<number | null>(null);
  const ejes = marcas(Math.max(...semanas.map((s) => s.total)));
  const tope = ejes.at(-1)!;
  const mejor = semanas.reduce((m, s, n) => (s.total > semanas[m]!.total ? n : m), 0);
  const ultima = semanas.length - 1;
  const cuantos = (n: number) => (n === 1 ? p.unPedido : con(p.nPedidos, { n }));
  const s = i === null ? null : semanas[i]!;
  return (
    <figure className={e.grafica}>
      <figcaption>
        <div><h2 className="t-xl">{p.ventas}</h2><p className="nota">{p.ventasNota}. {t.comun.simulado}.</p></div>
        <button type="button" className="hilo" onClick={() => setTabla(!tabla)}>{tabla ? p.graficaVentas : p.tablaVentas}</button>
      </figcaption>
      {tabla ? (
        <table className={e.tabla}>
          <thead><tr><th scope="col">{p.fecha}</th><th scope="col">{p.secciones.pedidos}</th><th scope="col">{p.total}</th></tr></thead>
          <tbody>{semanas.map((x, n) => <tr key={x.lunes}><th scope="row">{con(p.semana, { f: fechaCorta(x.lunes, lang) })}{n === ultima && ` (${p.enCurso.toLowerCase()})`}</th><td>{x.pedidos}</td><td>{dinero(x.total)}</td></tr>)}</tbody>
        </table>
      ) : (
        <div className={e.plano} onPointerLeave={() => setI(null)}>
          <div className={e.ejes} aria-hidden="true">{ejes.map((v) => <span key={v} style={{ bottom: `${(v / tope) * 100}%` }}>{compacto(v, tope >= 10000)}</span>)}</div>
          <div className={e.area}>
            <ul>
              {semanas.map((x, n) => (
                <li key={x.lunes}>
                  <button
                    type="button" aria-label={`${con(p.semana, { f: fechaCorta(x.lunes, lang) })}: ${dinero(x.total)}, ${cuantos(x.pedidos)}`} data-parcial={n === ultima || undefined} data-on={i === n || undefined}
                    onPointerEnter={() => setI(n)} onFocus={() => setI(n)} onBlur={() => setI(null)} onClick={() => setI(n)}
                  >
                    <i style={{ height: `${(x.total / tope) * 100}%` }} />
                    {i === null && (n === mejor || n === ultima) && <b style={{ bottom: `${(x.total / tope) * 100}%` }} aria-hidden="true">{n === ultima ? p.enCurso : dinero(x.total)}</b>}
                  </button>
                  <span aria-hidden="true">{fechaCorta(x.lunes, lang)}</span>
                </li>
              ))}
            </ul>
            {s && i !== null && (
              <div className={e.globo} data-lado={i < 2 ? 'izq' : i > ultima - 2 ? 'der' : undefined} aria-hidden="true" style={{ left: `${((i + 0.5) / semanas.length) * 100}%`, bottom: `calc(${(s.total / tope) * 100}% + 10px)` }}>
                <strong>{dinero(s.total)}</strong>
                <span>{con(p.semana, { f: fechaCorta(s.lunes, lang) })}</span>
                <span>{cuantos(s.pedidos)}{i === ultima && `, ${p.enCurso.toLowerCase()}`}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </figure>
  );
}
