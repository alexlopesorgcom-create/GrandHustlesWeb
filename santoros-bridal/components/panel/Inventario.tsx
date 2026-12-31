'use client';

import Link from 'next/link';
import { FotoVestido } from '@/components/base/Foto';
import { Icono } from '@/components/base/Icono';
import { useT } from '@/components/base/Textos';
import { cambiar, useExistencia } from '@/lib/almacen';
import { TALLAS, VESTIDOS, type Talla } from '@/lib/catalogo';
import { con, dinero } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import e from './panel.module.css';

const poner = (slug: string, x: Talla, n: number) => cambiar((d) => ({ ...d, existencias: { ...d.existencias, [`${slug}|${x}`]: Math.max(0, Math.min(99, n)) } }));

export function Inventario() {
  const { t, lang } = useT();
  const p = t.panel;
  const existencia = useExistencia();
  return (
    <>
      <header className={e.cabeza}><h1 className="t-2xl">{p.secciones.inventario}</h1><p className="suave">{p.inventarioTexto}</p></header>
      <ul className={e.inventario}>
        {VESTIDOS.map((v) => {
          const total = TALLAS.reduce<number>((s, x) => s + existencia(v.slug, x), 0);
          const agotadas = TALLAS.filter((x) => !existencia(v.slug, x)).length;
          return (
            <li key={v.slug}>
              <FotoVestido slug={v.slug} color={v.colores[0]} alt="" sizes="92px" />
              <div className={e.prenda}>
                <h2 className="t-l">{v.nombre}</h2>
                <p className="nota cifra">{dinero(v.precio)}, {con(p.unidades, { n: total })}</p>
                <p className="nota">{agotadas ? con(p.agotadas, { n: agotadas }) : p.sinAgotar}</p>
                <Link href={ruta(lang, 'vestidos', `/${v.slug}`)} className="hilo" aria-label={`${p.verFicha}: ${v.nombre}`}>{p.verFicha}</Link>
              </div>
              <ul className={e.tallas}>
                {TALLAS.map((x) => {
                  const n = existencia(v.slug, x);
                  return (
                    <li key={x} data-cero={!n || undefined}>
                      <span className="nota">{x}</span>
                      <button type="button" onClick={() => poner(v.slug, x, n + 1)} aria-label={`${p.mas}: ${v.nombre}, ${con(t.bolsa.talla, { t: x }).toLowerCase()}`}><Icono de="mas" tam={14} /></button>
                      <output className="cifra" aria-label={`${v.nombre}, ${con(t.bolsa.talla, { t: x }).toLowerCase()}`}>{n}</output>
                      <button type="button" onClick={() => poner(v.slug, x, n - 1)} disabled={!n} aria-label={`${p.menos}: ${v.nombre}, ${con(t.bolsa.talla, { t: x }).toLowerCase()}`}><Icono de="menos" tam={14} /></button>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </>
  );
}
