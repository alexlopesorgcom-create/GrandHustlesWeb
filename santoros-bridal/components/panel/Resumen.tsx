'use client';

import Link from 'next/link';
import { FotoVestido } from '@/components/base/Foto';
import { useT } from '@/components/base/Textos';
import { useExistencia, type Cita } from '@/lib/almacen';
import { TALLAS, VESTIDOS, vestido } from '@/lib/catalogo';
import { clave, fechaCorta, fechaLarga, hora, sumaDias } from '@/lib/fechas';
import { con, dinero, porcentaje } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import { masVistos, ventasPorSemana, ventasRecientes } from '@/lib/semillas';
import { useCitas, useCotizaciones, useHoy, usePedidos } from './datos';
import { Grafica } from './Grafica';
import e from './panel.module.css';

export function Resumen() {
  const hoy = useHoy();
  return hoy ? <Contenido hoy={hoy} /> : <div className={e.espera} />;
}

function Contenido({ hoy }: { hoy: Date }) {
  const { t, lang } = useT();
  const p = t.panel;
  const pedidos = usePedidos(hoy), citas = useCitas(hoy), cotizaciones = useCotizaciones(hoy);
  const existencia = useExistencia();
  const k = clave(hoy);
  const { ahora, antes } = ventasRecientes(pedidos, hoy);
  const cambio = antes ? (ahora - antes) / antes : 0;
  const futuras = citas.filter((c) => c.fecha >= k && c.estado !== 'cancelada');
  const semana = futuras.filter((c) => c.fecha < clave(sumaDias(hoy, 7)));
  const proximas = futuras.slice(0, 6);
  const vistos = masVistos();
  // Una por vestido: la talla más buscada que está a punto de terminarse.
  const bajas = VESTIDOS.flatMap((v) => { const talla = TALLAS.find((x) => x >= 4 && existencia(v.slug, x) === 1); return talla === undefined ? [] : [{ v, talla }]; }).slice(0, 6);
  const ir = (s: string) => ruta(lang, 'panel', s);
  const cifras = [
    { n: p.kpis.ventas, v: dinero(ahora), d: Math.round(cambio * 100) ? con(p.contra, { p: porcentaje(cambio, lang) }) : p.sinCambio, s: '/pedidos' },
    { n: p.kpis.citas, v: String(semana.length), d: con(p.pendientes, { n: semana.filter((c) => c.estado === 'pendiente').length }), s: '/citas' },
    { n: p.kpis.pedidos, v: String(pedidos.filter((x) => x.estado === 'taller').length), d: p.enTaller, s: '/pedidos' },
    { n: p.kpis.cotizaciones, v: String(cotizaciones.filter((c) => c.estado !== 'aceptada').length), d: p.abiertas, s: '/cotizaciones' },
  ];

  return (
    <>
      <header className={e.cabeza}><h1 className={`t-2xl ${e.mayuscula}`}>{fechaLarga(k, lang)}</h1></header>
      <dl className={e.cifras}>
        {cifras.map((c) => (
          <div key={c.n}><dt><Link href={ir(c.s)}>{c.n}</Link></dt><dd>{c.v}</dd><dd className="nota">{c.d}</dd></div>
        ))}
      </dl>
      <div className={e.principal}>
        <Grafica semanas={ventasPorSemana(pedidos, hoy)} />
        <section aria-labelledby="proximas">
          <Titulo id="proximas" texto={p.proximas} href={ir('/citas')} ver={p.verTodo} />
          <ul className={e.agenda}>{proximas.map((c) => <Renglon key={c.id} c={c} />)}</ul>
        </section>
      </div>
      <div className={e.principal}>
        <section aria-labelledby="vistos">
          <Titulo id="vistos" texto={p.vistos} />
          <ol className={e.vistos}>
            {vistos.map((x) => {
              const v = vestido(x.slug)!;
              return (
                <li key={x.slug}>
                  <FotoVestido slug={v.slug} color={v.colores[0]} alt="" sizes="56px" />
                  <span className={e.vistoNombre}><Link href={ruta(lang, 'vestidos', `/${v.slug}`)}>{v.nombre}</Link><i style={{ width: `${(x.visitas / vistos[0]!.visitas) * 100}%` }} /></span>
                  <span className="cifra">{con(p.visitas, { n: x.visitas })}</span>
                </li>
              );
            })}
          </ol>
        </section>
        <section aria-labelledby="bajas">
          <Titulo id="bajas" texto={p.bajos} href={ir('/inventario')} ver={p.verTodo} />
          {bajas.length ? (
            <ul className={e.bajas}>
              {bajas.map(({ v, talla }) => <li key={`${v.slug}${talla}`}><span>{v.nombre}</span><span className="suave">{con(p.quedaUna, { t: talla })}</span></li>)}
            </ul>
          ) : <p className="suave">{p.noBajas}</p>}
        </section>
      </div>
    </>
  );
}

function Titulo({ id, texto, href, ver }: { id: string; texto: string; href?: string; ver?: string }) {
  return <div className={e.titulo}><h2 id={id} className="t-xl">{texto}</h2>{href && <Link href={href} className="hilo" aria-label={`${ver}: ${texto}`}>{ver}</Link>}</div>;
}
function Renglon({ c }: { c: Cita }) {
  const { t, lang } = useT();
  const v = c.vestido && vestido(c.vestido);
  return (
    <li>
      <span><b className="cifra">{hora(c.hora, lang)}</b><span className="nota">{fechaCorta(c.fecha, lang)}</span></span>
      <span>{c.nombre}<span className="nota">{t.citas.motivos[c.motivo].t}{v && `, ${v.nombre}`}</span></span>
      <span className={e.estado} data-e={c.estado}>{t.panel.estadosCita[c.estado]}</span>
    </li>
  );
}
