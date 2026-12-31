'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Dialogo } from '@/components/base/Dialogo';
import { Icono } from '@/components/base/Icono';
import { useT } from '@/components/base/Textos';
import { useDemo } from '@/lib/almacen';
import { useConsulta } from '@/lib/consulta';
import { abrirBolsa } from '@/lib/interfaz';
import { NEGOCIO } from '@/lib/negocio';
import { cambiaIdioma, ruta, type Ruta } from '@/lib/rutas';
import { Marca } from './Marca';
import e from './marco.module.css';

const ENLACES = ['vestidos', 'atelier', 'eventos', 'paquetes'] as const satisfies Ruta[];
/** Zonas con luz propia que pasan por debajo de la cabecera. */
const ZONAS = 'main, main section[data-tono], main ~ footer';

export function Cabecera() {
  const { t, lang } = useT();
  const camino = usePathname();
  const consulta = useConsulta();
  const [menu, setMenu] = useState(false);
  const [antes, setAntes] = useState(camino);
  const ref = useRef<HTMLElement>(null);
  const favoritos = useDemo((d) => d.favoritos.length + d.disenos.length);
  const enBolsa = useDemo((d) => d.bolsa.reduce((s, a) => s + a.cantidad, 0));

  if (antes !== camino) {
    setAntes(camino);
    setMenu(false);
  }

  // Al cambiar de página toma en el acto la luz de la nueva: la transición ya la enseña con sus colores.
  useLayoutEffect(() => {
    const zona = [...document.querySelectorAll<HTMLElement>(ZONAS)].findLast((z) => {
      const { top, bottom } = z.getBoundingClientRect();
      return top + window.scrollY <= 70 && bottom + window.scrollY > 70;
    });
    if (ref.current && zona) ref.current.dataset.tono = zona.dataset.tono ?? 'dia';
  }, [camino]);

  // Se esconde al bajar, vuelve al subir y toma la luz de la sección que tiene debajo.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let y = window.scrollY;
    let pedido = 0;
    const pintar = () => {
      pedido = 0;
      const ahora = Math.max(0, window.scrollY);
      const baja = ahora > y;
      if (Math.abs(ahora - y) > 6 || ahora < 8) {
        el.toggleAttribute('data-oculta', baja && ahora > 160 && !el.contains(document.activeElement));
        y = ahora;
      }
      el.toggleAttribute('data-arriba', ahora < 8);
    };
    const mover = () => { pedido ||= requestAnimationFrame(pintar); };
    pintar();
    window.addEventListener('scroll', mover, { passive: true });

    const debajo = new Set<Element>();
    const zonas = [...document.querySelectorAll(ZONAS)];
    const io = new IntersectionObserver((cambios) => {
      for (const c of cambios) debajo[c.isIntersecting ? 'add' : 'delete'](c.target);
      const actual = zonas.findLast((z) => debajo.has(z));
      if (actual instanceof HTMLElement) el.dataset.tono = actual.dataset.tono ?? 'dia';
    }, { rootMargin: '-70px 0px -88% 0px' });
    zonas.forEach((z) => io.observe(z));
    return () => {
      window.removeEventListener('scroll', mover);
      cancelAnimationFrame(pedido);
      io.disconnect();
    };
  }, [camino]);

  const otro = lang === 'es' ? 'en' : 'es';
  const otroIdioma = `${cambiaIdioma(camino, otro)}${consulta ? `?${consulta}` : ''}`;
  const aqui = (r: Ruta) => (camino.startsWith(ruta(lang, r)) ? 'page' as const : undefined);

  return (
    <header ref={ref} className={e.cabecera} data-capa="cabecera" data-tono="dia" data-arriba="">
      <button type="button" className={`${e.boton} ${e.soloMovil}`} onClick={() => setMenu(true)} aria-label={t.nav.menu} aria-haspopup="dialog">
        <Icono de="menu" tam={26} />
      </button>
      <nav aria-label={t.nav.principal} className={e.nav}>
        <ul>
          {ENLACES.map((r) => (
            <li key={r}><Link href={ruta(lang, r)} className="hilo" aria-current={aqui(r)}>{t.nav[r]}</Link></li>
          ))}
        </ul>
      </nav>
      <Link href={ruta(lang, 'inicio')} className={e.inicio} aria-label={`${NEGOCIO.nombre}, ${t.nav.inicio.toLowerCase()}`}><Marca /></Link>
      <div className={e.utiles}>
        <a href={otroIdioma} hrefLang={otro} lang={otro} className={`hilo ${e.soloAncho}`}>{t.nav.otro}</a>
        <Link href={ruta(lang, 'favoritos')} className={`${e.boton} ${e.soloAncho}`} aria-label={`${t.nav.favoritos}: ${favoritos}`}>
          <Icono de="corazon" />{favoritos > 0 && <span className={e.cuenta} aria-hidden="true">{favoritos}</span>}
        </Link>
        <button type="button" className={e.boton} onClick={abrirBolsa} aria-label={`${t.nav.bolsa}: ${enBolsa}`} aria-haspopup="dialog">
          <Icono de="bolsa" />{enBolsa > 0 && <span className={e.cuenta} aria-hidden="true">{enBolsa}</span>}
        </button>
        <Link href={ruta(lang, 'citas')} className={`etiqueta ${e.cita} ${e.soloAncho}`}>{t.nav.citas}</Link>
      </div>

      <Dialogo marco abierto={menu} alCerrar={() => setMenu(false)} titulo={t.nav.menu} tituloOculto tipo="pantalla" tono="noche">
        <div className={e.menu}>
          <nav aria-label={t.nav.menu}>
            <ul>
              {([...ENLACES, 'citas'] as const).map((r, i) => (
                <li key={r} style={{ '--i': i } as React.CSSProperties}>
                  <Link href={ruta(lang, r)} aria-current={aqui(r)}>{t.nav[r]}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={e.menuPie}>
            <p>
              <Link href={ruta(lang, 'favoritos')} className="hilo">{t.nav.favoritos}{favoritos > 0 && ` (${favoritos})`}</Link>
              <a href={otroIdioma} hrefLang={otro} lang={otro} className="hilo">{t.nav.otro}</a>
              <Link href={ruta(lang, 'panel')} className="hilo">{t.nav.panel}</Link>
            </p>
            <address>
              {NEGOCIO.calle}, {NEGOCIO.ciudad}<br />
              <a href={NEGOCIO.tel}>{NEGOCIO.telefono}</a>
            </address>
          </div>
        </div>
      </Dialogo>
    </header>
  );
}
