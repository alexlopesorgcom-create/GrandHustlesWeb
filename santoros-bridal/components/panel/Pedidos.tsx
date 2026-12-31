'use client';

import { useState } from 'react';
import { Dialogo } from '@/components/base/Dialogo';
import { useT } from '@/components/base/Textos';
import { nombreArticulo } from '@/components/compra/articulos';
import { LineasBolsa, Miniatura } from '@/components/compra/LineasBolsa';
import type { EstadoPedido, Pedido } from '@/lib/almacen';
import { fechaCompleta, fechaCorta } from '@/lib/fechas';
import { con, dinero } from '@/lib/i18n';
import { avisar } from '@/lib/interfaz';
import { ENVIO } from '@/lib/negocio';
import { useBorrador } from '@/lib/traduccion';
import { ponerEstado, useHoy, usePedidos } from './datos';
import e from './panel.module.css';

const ESTADOS = ['nuevo', 'taller', 'listo', 'entregado'] as const satisfies EstadoPedido[];
const TANDA = 12;
const sinTildes = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function Pedidos() {
  const hoy = useHoy();
  return hoy ? <Contenido hoy={hoy} /> : <div className={e.espera} />;
}

function Contenido({ hoy }: { hoy: Date }) {
  const { t, lang } = useT();
  const p = t.panel;
  const todos = usePedidos(hoy);
  const [busca, setBusca] = useBorrador('pedidos.busca', '');
  const [estado, setEstado] = useBorrador<EstadoPedido | null>('pedidos.estado', null);
  const [cuantos, setCuantos] = useState(TANDA);
  const [abierto, setAbierto] = useBorrador<string | null>('pedidos.abierto', null);
  const q = sinTildes(busca.trim());
  const hallados = todos.filter((x) => !q || sinTildes(`${x.id} ${x.nombre} ${x.articulos.map((a) => nombreArticulo(a, t)).join(' ')}`).includes(q));
  const lista = hallados.filter((x) => !estado || x.estado === estado);
  const visto = todos.find((x) => x.id === abierto);
  const mover = (x: Pedido, a: EstadoPedido) => {
    const antes = x.estado;
    ponerEstado('pedidos', x.id, a);
    avisar(con(p.cambiado, { x: x.id, e: p.estadosPedido[a] }), { texto: t.comun.deshacer, alPulsar: () => ponerEstado('pedidos', x.id, antes) });
  };

  return (
    <>
      <header className={e.cabeza}><h1 className="t-2xl">{p.secciones.pedidos}</h1></header>
      <div className={e.filtros}>
        <div className="campo"><label htmlFor="busca">{p.buscar}</label><input id="busca" type="search" autoComplete="off" value={busca} onChange={(ev) => { setBusca(ev.target.value); setCuantos(TANDA); }} /></div>
        <div role="group" aria-label={p.estado}>
          <button type="button" className="hilo" aria-pressed={!estado} onClick={() => setEstado(null)}>{p.todos} ({hallados.length})</button>
          {ESTADOS.map((x) => <button key={x} type="button" className="hilo" aria-pressed={estado === x} onClick={() => { setEstado(x); setCuantos(TANDA); }}>{p.estadosPedido[x]} ({hallados.filter((y) => y.estado === x).length})</button>)}
        </div>
      </div>
      {lista.length ? (
        <table className={e.pedidos}>
          <thead><tr><th scope="col">{p.pedido}</th><th scope="col">{p.clienta}</th><th scope="col">{p.articulos}</th><th scope="col">{p.entrega}</th><th scope="col">{p.total}</th><th scope="col">{p.estado}</th></tr></thead>
          <tbody>
            {lista.slice(0, cuantos).map((x) => (
              <tr key={x.id} data-propio={x.propio || undefined}>
                <th scope="row"><button type="button" onClick={() => setAbierto(x.id)} aria-haspopup="dialog" className="cifra">{x.id}</button><span className="nota">{fechaCorta(x.fecha, lang)}</span></th>
                <td data-c="clienta">{x.nombre}{x.propio && <span className={e.tuyo}>{p.tuyo}</span>}</td>
                <td data-c="articulos"><span className={e.prendas}>{x.articulos.slice(0, 3).map((a) => <Miniatura key={a.id} a={a} sizes="44px" />)}<span>{nombreArticulo(x.articulos[0]!, t)}{x.articulos.length > 1 && ` +${x.articulos.length - 1}`}</span></span></td>
                <td data-c="entrega">{t.checkout[x.entrega]}</td>
                <td data-c="total" className="cifra">{dinero(x.total)}</td>
                <td data-c="estado">
                  <span className={e.paso}>
                    <Puntadas n={ESTADOS.indexOf(x.estado) + 1} />
                    <select value={x.estado} aria-label={`${p.estado}: ${x.id}`} onChange={(ev) => mover(x, ev.target.value as EstadoPedido)}>{ESTADOS.map((s) => <option key={s} value={s}>{p.estadosPedido[s]}</option>)}</select>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className={`t-l suave ${e.nada}`}>{p.sinResultados}</p>}
      {lista.length > cuantos && <button type="button" className={`hilo ${e.mas}`} onClick={() => setCuantos(cuantos + TANDA)}>{p.mas12}</button>}

      <Dialogo
        abierto={!!visto} alCerrar={() => setAbierto(null)} titulo={visto ? `${p.pedido} ${visto.id}` : p.detalle}
        pie={visto && visto.estado !== 'entregado' && (() => {
          const s = ESTADOS[ESTADOS.indexOf(visto.estado) + 1]!;
          return <button type="button" className={`etiqueta ${e.todoAncho}`} onClick={() => mover(visto, s)}>{con(p.avanzar, { e: p.estadosPedido[s].toLowerCase() })}</button>;
        })()}
      >
        {visto && (
          <>
            <p className="t-l">{visto.nombre}</p>
            <p className="suave t-s">{fechaCompleta(visto.fecha, lang)}. {t.checkout[visto.entrega]}.</p>
            <ol className={e.costura}>
              {ESTADOS.map((s, i) => <li key={s} data-on={i <= ESTADOS.indexOf(visto.estado) || undefined} aria-current={s === visto.estado ? 'step' : undefined}>{p.estadosPedido[s]}</li>)}
            </ol>
            <LineasBolsa articulos={visto.articulos} fijo />
            {visto.entrega === 'domicilio' && <p className={e.envio}><span>{t.checkout.envio}</span><span className="cifra">{dinero(ENVIO)}</span></p>}
            <p className={e.total}><span className="nota">{t.checkout.total}</span><span className="t-xl cifra">{dinero(visto.total)}</span></p>
          </>
        )}
      </Dialogo>
    </>
  );
}

/** Avance en cuatro puntadas. El estado va siempre escrito al lado. */
function Puntadas({ n }: { n: number }) {
  return <i className={e.puntadas} aria-hidden="true">{[1, 2, 3, 4].map((x) => <i key={x} data-on={x <= n || undefined} />)}</i>;
}
