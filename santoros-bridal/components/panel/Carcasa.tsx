'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Dialogo } from '@/components/base/Dialogo';
import { useT } from '@/components/base/Textos';
import { Marca } from '@/components/marco/Marca';
import { reiniciar } from '@/lib/almacen';
import { avisar } from '@/lib/interfaz';
import { cambiaIdioma, ruta } from '@/lib/rutas';
import e from './panel.module.css';

const SECCIONES = { resumen: '', pedidos: '/pedidos', citas: '/citas', inventario: '/inventario', cotizaciones: '/cotizaciones' } as const;
export type Seccion = keyof typeof SECCIONES;

export function Carcasa({ children }: { children: ReactNode }) {
  const { t, lang } = useT();
  const p = t.panel;
  const camino = usePathname();
  const [pregunta, setPregunta] = useState(false);
  const nav = useRef<HTMLElement>(null);
  // En el teléfono las secciones se deslizan: la activa queda siempre a la vista.
  useLayoutEffect(() => {
    const tira = nav.current!;
    const activa = tira.querySelector('[aria-current]')?.getBoundingClientRect();
    if (activa) tira.scrollLeft += (activa.left + activa.right) / 2 - innerWidth / 2;
  }, [camino]);
  const base = ruta(lang, 'panel');
  const otro = lang === 'es' ? 'en' : 'es';
  return (
    <div className={e.carcasa}>
      <header className={e.lado} data-tono="noche" data-capa="costado">
        <div className={e.rotulo}>
          <Link href={ruta(lang, 'inicio')}><Marca /></Link>
          <p>{p.titulo}<span className="nota">{p.demo}</span></p>
        </div>
        <nav ref={nav} aria-label={p.secciones2}>
          <ul>
            {(Object.keys(SECCIONES) as Seccion[]).map((s) => {
              const href = `${base}${SECCIONES[s]}`;
              return <li key={s}><Link href={href} aria-current={camino === href ? 'page' : undefined}>{p.secciones[s]}</Link></li>;
            })}
          </ul>
        </nav>
        <div className={e.ladoPie}>
          <p>
            <Link href={ruta(lang, 'inicio')} className="hilo">{p.tienda}</Link>
            <a href={cambiaIdioma(camino, otro)} hrefLang={otro} lang={otro} className="hilo">{t.nav.otro}</a>
            <button type="button" className="hilo" onClick={() => setPregunta(true)}>{p.reiniciar}</button>
          </p>
        </div>
      </header>
      {children}
      <Dialogo
        abierto={pregunta} alCerrar={() => setPregunta(false)} titulo={p.reiniciar} tipo="centro"
        pie={
          <p className="acciones">
            <button type="button" className="etiqueta" onClick={() => { reiniciar(); setPregunta(false); avisar(p.reiniciada); }}>{p.si}</button>
            <button type="button" className="hilo" onClick={() => setPregunta(false)}>{p.no}</button>
          </p>
        }
      >
        <p>{p.confirmar}</p>
      </Dialogo>
    </div>
  );
}
