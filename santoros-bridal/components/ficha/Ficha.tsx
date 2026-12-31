'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { CintaMetrica } from '@/components/base/CintaMetrica';
import { FotoVestido } from '@/components/base/Foto';
import { FotoViajera } from '@/components/base/FotoViajera';
import { Icono } from '@/components/base/Icono';
import { Muestra } from '@/components/base/Muestra';
import { Precio } from '@/components/base/Precio';
import { Radios } from '@/components/base/Radios';
import { useT } from '@/components/base/Textos';
import { Visor, type FotoVisor } from '@/components/base/Visor';
import { Favorito } from '@/components/catalogo/Favorito';
import { altVestido } from '@/components/catalogo/textos';
import { agregar, useExistencia } from '@/lib/almacen';
import { anchosDe, VISTAS, type Talla, type Vestido, type Vista } from '@/lib/catalogo';
import { COLORES, type Color } from '@/lib/colores';
import { ponerConsulta, useConsulta } from '@/lib/consulta';
import { abrirBolsa } from '@/lib/interfaz';
import { ruta } from '@/lib/rutas';
import { useBorrador } from '@/lib/traduccion';
import { Escenario } from './Escenario';
import { GuiaTallas } from './GuiaTallas';
import e from './ficha.module.css';

/** Cuánto amplía la lupa de la fotografía principal. */
const AUMENTO = 2.4;

export function Ficha({ v }: { v: Vestido }) {
  const { t, lang } = useT();
  const f = t.ficha;
  const consulta = new URLSearchParams(useConsulta());
  const pedido = consulta.get('color') as Color | null;
  const color = pedido && v.colores.includes(pedido) ? pedido : v.colores[0];
  const principal = color === v.colores[0];
  const vistas: readonly Vista[] = principal ? VISTAS : ['front'];
  const [elegida, setVista] = useBorrador<Vista>('ficha.vista', 'front');
  const vista = principal ? elegida : 'front';
  const [talla, setTalla] = useBorrador<Talla | null>('ficha.talla', null);
  const [falta, setFalta] = useState(false);
  const [guia, setGuia] = useState(false);
  const [visor, setVisor] = useState<number | null>(null);
  const existencia = useExistencia();
  const lente = useRef<HTMLDivElement>(null);
  const tallas = useRef<HTMLDivElement>(null);

  const quedan = talla === null ? null : existencia(v.slug, talla);
  const ponColor = (c: Color) => { ponerConsulta(c === v.colores[0] ? '' : `color=${c}`); setVista('front'); };
  const ponTalla = (x: Talla) => { setTalla(x); setFalta(false); };
  const alaBolsa = () => {
    if (talla === null || !quedan) {
      setFalta(true);
      tallas.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
      return;
    }
    agregar({ tipo: 'vestido', slug: v.slug, color, talla, precio: v.precio });
    abrirBolsa();
  };

  // Cuentahílos: la lupa cuadrada con la que se revisa una tela.
  const mira = (ev: React.PointerEvent) => {
    const l = lente.current;
    if (!l || ev.pointerType !== 'mouse') return;
    const caja = ev.currentTarget.getBoundingClientRect();
    const x = ev.clientX - caja.left, y = ev.clientY - caja.top;
    // La foto (3:4) cubre la caja y sobresale: se busca qué punto suyo queda bajo el cursor.
    const [px, py] = getComputedStyle(ev.currentTarget.querySelector('img')!).objectPosition.split(' ').map((n) => parseFloat(n) / 100);
    const ancho = Math.max(caja.width, caja.height * 0.75), alto = ancho / 0.75;
    const fx = x + (ancho - caja.width) * px!, fy = y + (alto - caja.height) * py!;
    l.style.translate = `${x}px ${y}px`;
    l.style.backgroundSize = `${ancho * AUMENTO}px ${alto * AUMENTO}px`;
    l.style.backgroundPosition = `${100 - fx * AUMENTO}px ${100 - fy * AUMENTO}px`;
    l.style.backgroundImage = `url(/img/vestidos/${v.slug}-${color}-${vista}-810.webp)`;
  };
  const fotos: FotoVisor[] = vistas.map((x) => ({
    id: `${color}-${x}`, base: `/img/vestidos/${v.slug}-${color}-${x}`, anchos: anchosDe(v.slug, color, x), ancho: 1080, alto: 1440,
    alt: altVestido(v, color, x, lang, t), titulo: `${v.nombre}, ${f.vistas[x].toLowerCase()}`,
  }));

  return (
    <div className={e.ficha}>
      <section className={e.galeria} aria-label={f.galeria.replace('{nombre}', v.nombre)}>
        <div className={e.tomas} role="group" aria-label={f.galeria.replace('{nombre}', v.nombre)}>
          {vistas.map((x) => (
            <button key={x} type="button" aria-pressed={vista === x} onClick={() => setVista(x)} className={e.toma}>
              <FotoVestido slug={v.slug} color={color} vista={x} alt="" sizes="96px" />
              <span>{f.vistas[x]}</span>
            </button>
          ))}
          {!principal && <p className="nota">{f.soloFrente}</p>}
        </div>
        <FotoViajera slug={v.slug} y={.8}>
          <div className={e.principal} onPointerMove={mira}>
            <Escenario v={v} color={color} vista={vista} sizes="(max-width: 960px) 100vw, 50vw" prioridad />
            <button type="button" className={e.ampliar} onClick={() => setVisor(vistas.indexOf(vista))} aria-label={`${f.ampliar}: ${f.vistas[vista].toLowerCase()}`}>
              <span><Icono de="ampliar" tam={22} /></span>
            </button>
            <div ref={lente} className={e.lente} aria-hidden="true" />
            <p className={e.ilustrativa}>{t.comun.ilustrativa}</p>
          </div>
        </FotoViajera>
      </section>

      <section className={e.datos}>
        <h1 className="t-2xl">{v.nombre}</h1>
        <p className="suave">{v.linea[lang]}</p>
        <Precio n={v.precio} nota={t.comun.muestra} clase={e.precio} />
        <p className={`t-l ${e.historia}`}>{v.historia[lang]}</p>

        <div className={e.grupo}>
          <h2 id="ficha-color" className={e.rotulo}>{t.comun.color}<span>{COLORES[color][lang]}</span></h2>
          <Radios de="ficha-color" clase={e.colores}>
            {v.colores.map((c) => <Muestra key={c} color={c} modo="radio" activo={c === color} alElegir={() => ponColor(c)} />)}
          </Radios>
        </div>

        <div className={e.grupo} ref={tallas}>
          <div className={e.filaTalla}>
            <h2 className={e.rotulo}>{t.catalogo.talla}
              <span role="status">{quedan === null ? (falta ? '' : f.elige) : quedan === 1 ? f.ultimas : quedan ? f.disponible : f.agotada}</span>
            </h2>
            <button type="button" className="hilo" onClick={() => setGuia(true)}>{f.guia}</button>
          </div>
          <CintaMetrica modo="radio" etiqueta={t.catalogo.talla} activas={talla === null ? [] : [talla]} alElegir={ponTalla} agotada={{ es: (x) => existencia(v.slug, x) === 0, texto: f.agotada }} />
          {falta && <p className="error" role="alert">{f.elige}</p>}
          <p className="nota">{f.nota}</p>
        </div>

        <div className={e.comprar}>
          <button type="button" className="etiqueta" onClick={alaBolsa}>{f.agregar}</button>
          <Favorito slug={v.slug} nombre={v.nombre} conTexto />
        </div>
        <p className={`acciones ${e.otras}`}>
          <Link href={`${ruta(lang, 'citas')}?vestido=${v.slug}`} className="hilo">{f.probar}</Link>
          <Link href={`${ruta(lang, 'atelier')}?${v.atelier}`} className="hilo">{f.atelier}</Link>
        </p>
      </section>

      <GuiaTallas abierto={guia} alCerrar={() => setGuia(false)} alUsar={ponTalla} />
      <Visor fotos={fotos} indice={visor} alCambiar={(i) => { setVisor(i); setVista(vistas[i]!); }} alCerrar={() => setVisor(null)} />
    </div>
  );
}
