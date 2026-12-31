'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { PuntoCruz } from '@/components/base/Muestra';
import { useT } from '@/components/base/Textos';
import { Hebra, Virgulilla } from '@/components/base/Virgulilla';
import { cambiar, idCorto, totalBolsa, useDemo, useMontado, type Pedido } from '@/lib/almacen';
import { clave } from '@/lib/fechas';
import { con, dinero } from '@/lib/i18n';
import { ENVIO, NEGOCIO } from '@/lib/negocio';
import { ruta } from '@/lib/rutas';
import { useBorrador } from '@/lib/traduccion';
import { LineasBolsa } from './LineasBolsa';
import e from './compra.module.css';

const APARTADO = 0.3;
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Pago simulado. No hay campos de tarjeta: la de demostración ya viene puesta y no se puede editar. */
export function Checkout() {
  const { t, lang } = useT();
  const c = t.checkout;
  const montado = useMontado();
  const bolsa = useDemo((d) => d.bolsa);
  const [paso, setPaso] = useBorrador('pago.paso', 0);
  const [nombre, setNombre] = useBorrador('pago.nombre', '');
  const [correo, setCorreo] = useBorrador('pago.correo', '');
  const [error, setError] = useState<'nombre' | 'correo' | null>(null);
  const [entrega, setEntrega] = useBorrador<Pedido['entrega']>('pago.entrega', 'tienda');
  const [plan, setPlan] = useBorrador<'completo' | 'apartado'>('pago.plan', 'completo');
  const [procesando, setProcesando] = useState(false);
  const [todas, setTodas] = useState(false);
  const [hecho, setHecho] = useBorrador<Pedido | null>('pago.hecho', null);
  const titulos = useRef<(HTMLHeadingElement | null)[]>([]);
  const pasos = useRef<HTMLDivElement>(null);
  const listo = useRef<HTMLHeadingElement>(null);
  const movido = useRef(false);

  const muchas = bolsa.length > 2;
  const envio = entrega === 'domicilio' ? ENVIO : 0;
  const total = totalBolsa(bolsa) + envio;
  const hoy = plan === 'apartado' ? Math.round(total * APARTADO) : total;

  useEffect(() => {
    if (!movido.current) return;
    titulos.current[paso]?.focus({ preventScroll: true });
    if (pasos.current) acomodar(pasos.current, paso);
  }, [paso]);
  useEffect(() => { if (hecho) listo.current?.focus(); }, [hecho]);
  const ir = (n: number) => { movido.current = true; setPaso(n); };

  const datos = (ev: FormEvent) => {
    ev.preventDefault();
    const mal = !nombre.trim() ? 'nombre' : !CORREO.test(correo.trim()) ? 'correo' : null;
    setError(mal);
    if (mal) document.getElementById(`k-${mal}`)?.focus();
    else ir(1);
  };
  const pagar = () => {
    setProcesando(true);
    setTimeout(() => {
      const pedido: Pedido = { id: idCorto('P'), fecha: clave(new Date()), nombre: nombre.trim(), articulos: bolsa, entrega, total, estado: 'nuevo', propio: true };
      cambiar((d) => ({ ...d, pedidos: [pedido, ...d.pedidos], bolsa: [] }));
      setHecho(pedido);
      window.scrollTo({ top: 0 });
    }, 2300);
  };

  if (hecho) {
    return (
      <div className={e.hecho}>
        <div>
          <h1 ref={listo} tabIndex={-1} className="t-3xl">{c.listo}</h1>
          <p className="t-l">{con(c.listoTexto, { id: hecho.id })}</p>
          <p className="acciones">
            <Link href={ruta(lang, 'panel', '/pedidos')} className="etiqueta">{c.verPanel}</Link>
            <Link href={ruta(lang, 'inicio')} className="hilo">{c.inicio}</Link>
          </p>
        </div>
        {/* Etiqueta colgante, como la que acompaña al vestido en el perchero. */}
        <div className={e.colgante}>
          <svg viewBox="0 0 120 150" aria-hidden="true"><Hebra d="M60 150C52 110 20 84 34 44S84 6 78 44 66 110 60 150" grosor={2} /></svg>
          <div>
            <Virgulilla ancho={44} />
            <p className="t-l cifra">{hecho.id}</p>
            <LineasBolsa articulos={hecho.articulos} fijo />
            <p className={e.total}><span className="nota">{c.total}</span><span className="t-l cifra">{dinero(hecho.total)}</span></p>
          </div>
        </div>
      </div>
    );
  }

  if (montado && !bolsa.length) {
    return (
      <div className={e.nadie}>
        <h1 className="t-3xl">{c.vacio}</h1>
        <p className="t-l suave">{c.vacioTexto}</p>
        <Link href={ruta(lang, 'vestidos')} className="etiqueta">{t.home.ver}</Link>
      </div>
    );
  }

  const bloque = (n: number, resumen: string, contenido: ReactNode) => (
    <section className={e.bloque} data-on={paso === n || undefined} data-hecho={paso > n || undefined}>
      <header>
        <h2 ref={(x) => { titulos.current[n] = x; }} tabIndex={-1} className="t-xl">{c.pasos[n]}<span className="oculto-visual">. {con(c.paso, { i: n + 1, n: 3 })}</span></h2>
        {paso > n && <><p className="suave">{resumen}</p><button type="button" className="hilo" onClick={() => ir(n)} disabled={procesando}>{c.editar}</button></>}
      </header>
      <div className={e.pliegue} inert={paso !== n}><div>{contenido}</div></div>
    </section>
  );

  return (
    <>
      <header className={e.cabezaPago}>
        <h1 className="t-2xl">{c.titulo}</h1>
        <p>{c.aviso}</p>
      </header>
      <div className={e.pago} data-montado={montado || undefined}>
        <div ref={pasos} className={e.pasos}>
          {bloque(0, nombre, (
            <form onSubmit={datos} noValidate className={e.formulario}>
              <p className={e.ejemplo}><button type="button" className="hilo" onClick={() => { setNombre(c.titular); setCorreo('clienta@example.com'); setError(null); }}>{c.ejemplo}</button></p>
              <div className="campo">
                <label htmlFor="k-nombre">{c.nombre}</label>
                <input id="k-nombre" autoComplete="off" maxLength={60} value={nombre} aria-invalid={error === 'nombre'} aria-describedby="k-nombre-e" onChange={(ev) => { setNombre(ev.target.value); setError(null); }} />
                <p id="k-nombre-e" className="error" role="alert">{error === 'nombre' && c.faltaNombre}</p>
              </div>
              <div className="campo">
                <label htmlFor="k-correo">{c.correo}</label>
                <input id="k-correo" type="email" inputMode="email" autoComplete="off" maxLength={80} value={correo} aria-invalid={error === 'correo'} aria-describedby="k-correo-e" onChange={(ev) => { setCorreo(ev.target.value); setError(null); }} />
                <p id="k-correo-e" className="error" role="alert">{error === 'correo' && c.correoMal}</p>
              </div>
              <button type="submit" className="etiqueta">{c.continuar}</button>
            </form>
          ))}
          {bloque(1, entrega === 'tienda' ? c.tienda : c.domicilio, (
            <fieldset>
              <legend className="oculto-visual">{c.entrega}</legend>
              {(['tienda', 'domicilio'] as const).map((x) => (
                <Eleccion key={x} nombre="entrega" activo={entrega === x} alElegir={() => setEntrega(x)} titulo={c[x]} detalle={x === 'tienda' ? `${c.tiendaD}. ${NEGOCIO.calle}` : c.domicilioD} lado={x === 'tienda' ? c.gratis : dinero(ENVIO)} />
              ))}
              <p className={`acciones ${e.botones}`}><button type="button" className="etiqueta" onClick={() => ir(2)}>{c.continuar}</button><button type="button" className="hilo" onClick={() => ir(0)}>{c.atras}</button></p>
            </fieldset>
          ))}
          {bloque(2, '', (
            <div className={e.cobro}>
              <div className={e.tarjeta} role="img" aria-label={`${c.pago}, ${c.terminacion}`}>
                <span className={e.tarjetaMarca}>Santoro’s <i>Bridal</i></span>
                <svg viewBox="0 0 340 90" aria-hidden="true"><Hebra d="M-10 62C40 6 104 4 170 44s122 44 184-22" grosor={2.4} /></svg>
                <span className="cifra">0000 0000 0000 0000</span>
                <span className={e.tarjetaPie}><span>{c.titular}</span><span>{c.vence} 00/00</span></span>
              </div>
              <fieldset>
                <legend className="oculto-visual">{c.plan}</legend>
                <Eleccion nombre="plan" activo={plan === 'completo'} alElegir={() => setPlan('completo')} titulo={c.completo} lado={dinero(total)} />
                <Eleccion nombre="plan" activo={plan === 'apartado'} alElegir={() => setPlan('apartado')} titulo={c.apartado} detalle={con(c.apartadoD, { a: dinero(Math.round(total * APARTADO)) })} lado={dinero(Math.round(total * APARTADO))} />
              </fieldset>
              <div className={e.botones}>
                <button type="button" className={`etiqueta ${e.pagar}`} onClick={pagar} aria-disabled={procesando} disabled={procesando}>{procesando ? c.procesando : c.completar}</button>
                <svg viewBox="0 0 400 12" preserveAspectRatio="none" className={e.costura} data-on={procesando || undefined} aria-hidden="true"><path d="M2 6h396" pathLength={1} /></svg>
                <p className="nota" role="status">{procesando ? c.procesando : t.bolsa.nota}</p>
              </div>
            </div>
          ))}
        </div>

        <aside className={e.resumen} aria-label={c.resumen} data-corto={(muchas && !todas) || undefined}>
          <h2 className="t-xl">{c.resumen}</h2>
          <LineasBolsa articulos={bolsa} fijo />
          {muchas && <button type="button" className="hilo" aria-expanded={todas} onClick={() => setTodas(!todas)}>{todas ? c.verMenos : con(c.verTodos, { n: bolsa.length })}</button>}
          <dl>
            <div><dt>{t.bolsa.subtotal}</dt><dd className="cifra">{dinero(totalBolsa(bolsa))}</dd></div>
            <div><dt>{c.envio}</dt><dd className="cifra">{envio ? dinero(envio) : c.gratis}</dd></div>
            <div className={e.granTotal}><dt>{c.total}</dt><dd className="t-xl cifra">{dinero(total)}</dd></div>
            {plan === 'apartado' && <div><dt>{c.hoy}</dt><dd className="cifra">{dinero(hoy)}</dd></div>}
          </dl>
        </aside>
      </div>
    </>
  );
}

/**
 * Deja a la vista los pasos desde el primero. Mide la altura final, no la del pliegue a medio abrir,
 * y si hay que subir reserva el sitio de la cabecera, que reaparece.
 */
function acomodar(lista: HTMLElement, paso: number) {
  const { top } = lista.getBoundingClientRect();
  const libre = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const alto = [...lista.children].slice(0, paso + 1).reduce((s, b, i) => s + b.firstElementChild!.clientHeight + (i === paso ? b.lastElementChild!.firstElementChild!.scrollHeight : 0), 0);
  if (top >= libre && top + alto <= innerHeight) return;
  lista.style.scrollMarginTop = top < libre ? '' : 'calc(var(--cabecera) * -1)';
  lista.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function Eleccion({ nombre, activo, alElegir, titulo, detalle, lado }: { nombre: string; activo: boolean; alElegir: () => void; titulo: string; detalle?: string; lado: string }) {
  return (
    <label className={e.eleccion}>
      <input type="radio" name={nombre} className="oculto-visual" checked={activo} onChange={alElegir} />
      <span className={e.marcaCruz}>{activo && <PuntoCruz />}</span>
      <span><b>{titulo}</b>{detalle && <span className="nota">{detalle}</span>}</span>
      <span className="cifra">{lado}</span>
    </label>
  );
}
