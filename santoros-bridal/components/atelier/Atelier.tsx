'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Casilla } from '@/components/base/Casilla';
import { CintaMetrica } from '@/components/base/CintaMetrica';
import { Icono } from '@/components/base/Icono';
import { Muestra } from '@/components/base/Muestra';
import { Precio } from '@/components/base/Precio';
import { Radios } from '@/components/base/Radios';
import { useT } from '@/components/base/Textos';
import { agregar, cambiar, idCorto } from '@/lib/almacen';
import {
  aConsulta, BORDADOS, deConsulta, describe, DISENO_INICIAL, ESCOTES, EXTRAS, FALDAS, HILOS, MANGAS, precioDiseno,
  type Bordado, type Diseno, type Escote, type Extra, type Falda, type Hilo, type Lado, type Manga,
} from '@/lib/atelier';
import type { Talla } from '@/lib/catalogo';
import { COLORES, LISTA_COLORES, type Color } from '@/lib/colores';
import { ponerConsulta, useConsulta } from '@/lib/consulta';
import { dinero } from '@/lib/i18n';
import { abrirBolsa, avisar } from '@/lib/interfaz';
import { ruta } from '@/lib/rutas';
import { useBorrador } from '@/lib/traduccion';
import { Carrete } from './Carrete';
import { Croquis } from './Croquis';
import { LienzoVestido, type LienzoApi } from './LienzoVestido';
import { Opcion } from './Opcion';
import e from './atelier.module.css';

const PASOS = ['silueta', 'corpino', 'color', 'bordado', 'extras'] as const;
type Paso = (typeof PASOS)[number];
const claves = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
const alAzar = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;

/** Combina solo colores que se llevan bien. */
const sorpresa = (): Diseno => {
  const color = alAzar(LISTA_COLORES);
  const claro = ['marfil', 'champan', 'rosa', 'lavanda', 'cielo'].includes(color);
  const falda = alAzar(claves(FALDAS));
  return {
    falda, escote: alAzar(claves(ESCOTES)), manga: alAzar(claves(MANGAS)), colorFalda: color, colorCorpino: Math.random() < 0.75 ? color : claro ? 'marfil' : color,
    bordado: alAzar(claves(BORDADOS)), hilo: alAzar(claro ? ['perla', 'oro', 'plata', 'cobre'] as const : ['oro', 'plata', 'cobre'] as const),
    extras: { brillo: Math.random() < 0.6, capa: Math.random() < 0.3, mono: Math.random() < 0.25, cinturon: Math.random() < 0.3 },
  };
};

export function Atelier() {
  const { t, lang } = useT();
  const a = t.atelier;
  const consulta = useConsulta();
  const d = consulta ? deConsulta(consulta) : DISENO_INICIAL;
  const [lado, setLado] = useBorrador<Lado>('atelier.lado', 'f');
  const [paso, setPaso] = useBorrador<Paso>('atelier.paso', 'silueta');
  const [talla, setTalla] = useBorrador<Talla>('atelier.talla', 8);
  const [pasado, setPasado] = useBorrador<string[]>('atelier.pasado', []);
  const lienzo = useRef<LienzoApi>(null);
  const panel = useRef<HTMLDivElement>(null);

  const pon = (p: Partial<Diseno>) => {
    const antes = aConsulta(d), despues = aConsulta({ ...d, ...p });
    if (antes === despues) return;
    setPasado((x) => [...x.slice(-30), antes]);
    ponerConsulta(despues);
    // Lo que solo se ve por detrás, se enseña por detrás.
    if (p.extras?.mono && !d.extras.mono) setLado('b');
  };
  const deshacer = () => {
    const ultimo = pasado.at(-1);
    if (ultimo === undefined) return;
    setPasado(pasado.slice(0, -1));
    ponerConsulta(ultimo);
  };
  const miniatura = async () => {
    const b = await lienzo.current?.foto(240, 'image/webp', 0.82);
    if (!b) return undefined;
    return new Promise<string>((bien) => { const l = new FileReader(); l.onload = () => bien(String(l.result)); l.readAsDataURL(b); });
  };
  const guardar = async () => {
    const m = await miniatura();
    cambiar((x) => ({ ...x, disenos: [{ id: idCorto('D'), consulta: aConsulta(d), miniatura: m }, ...x.disenos.filter((y) => y.consulta !== aConsulta(d))].slice(0, 12) }));
    avisar(a.guardado, { texto: t.nav.favoritos, href: ruta(lang, 'favoritos') });
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}?${aConsulta(d)}`);
      avisar(a.copiado);
    } catch { avisar(a.copiaFalla); }
  };
  const descargar = async () => {
    const b = await lienzo.current?.foto(900, 'image/jpeg', 0.92);
    if (!b) return;
    const url = URL.createObjectURL(b);
    const l = Object.assign(document.createElement('a'), { href: url, download: 'santoros-diseno-de-muestra.jpg' });
    l.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  };
  const alaBolsa = async () => {
    agregar({ tipo: 'diseno', color: d.colorFalda, talla, precio: precioDiseno(d), diseno: aConsulta(d), miniatura: await miniatura() });
    abrirBolsa();
  };

  // En móvil, cambiar de paso lleva las opciones al principio.
  useEffect(() => { panel.current?.scrollTo({ left: 0 }); }, [paso]);

  const seccion = (p: Paso) => ({ 'data-paso': p, 'data-on': paso === p || undefined, className: e.paso });
  const precio = (n: number) => (n ? `+${dinero(n)}` : undefined);

  return (
    <div className={e.atelier}>
      <div className={e.escena}>
        <LienzoVestido ref={lienzo} diseno={d} lado={lado} clase={e.lienzo} />
        <div className={e.sobre}>
          <div role="group" aria-label={a.lado} className={e.lados}>
            {(['f', 'b'] as const).map((l) => <button key={l} type="button" className="hilo" aria-pressed={lado === l} onClick={() => setLado(l)}>{l === 'f' ? a.frente : a.espalda}</button>)}
          </div>
          <div className={e.rapidos}>
            <button type="button" onClick={deshacer} disabled={!pasado.length} aria-label={a.deshacer} title={a.deshacer}><Icono de="deshacer" /></button>
            <button type="button" onClick={() => pon(sorpresa())} className={e.sorpresa}><Icono de="dado" /><span>{a.sorpresa}</span></button>
          </div>
        </div>
        <p className={e.ilustrativa}>{t.comun.ilustrativa}</p>
      </div>

      <div className={e.mesa}>
        <header className={e.cabeza}>
          <h1 className="t-2xl">{a.titulo}</h1>
          <p className="suave">{a.intro}</p>
        </header>

        <div role="group" aria-label={a.titulo} className={e.pestanas}>
          {PASOS.map((p) => <button key={p} type="button" className="hilo" aria-pressed={paso === p} aria-controls={`paso-${p}`} onClick={() => setPaso(p)}>{a.pasos[p]}</button>)}
        </div>

        <div ref={panel} className={e.pasos}>
          <section id="paso-silueta" {...seccion('silueta')}>
            <h2 id="t-falda" data-eco="">{a.falda}</h2>
            <Radios de="t-falda" clase={e.opciones}>
              {claves(FALDAS).map((x: Falda) => <Opcion key={x} nombre={FALDAS[x][lang]} activo={d.falda === x} alElegir={() => pon({ falda: x })}><Croquis parte="falda" de={x} /></Opcion>)}
            </Radios>
          </section>

          <section id="paso-corpino" {...seccion('corpino')}>
            <h2 id="t-escote">{a.escote}</h2>
            <Radios de="t-escote" clase={e.opciones}>
              {claves(ESCOTES).map((x: Escote) => <Opcion key={x} nombre={ESCOTES[x][lang]} activo={d.escote === x} alElegir={() => pon({ escote: x })}><Croquis parte="escote" de={x} /></Opcion>)}
            </Radios>
            <h2 id="t-mangas">{a.mangas}</h2>
            <Radios de="t-mangas" clase={e.opciones}>
              {claves(MANGAS).map((x: Manga) => <Opcion key={x} nombre={MANGAS[x][lang]} activo={d.manga === x} alElegir={() => pon({ manga: x })}><Croquis parte="manga" de={x} /></Opcion>)}
            </Radios>
          </section>

          <section id="paso-color" {...seccion('color')}>
            <Telas id="t-cf" titulo={a.colorFalda} color={d.colorFalda} alElegir={(c) => pon(d.colorCorpino === d.colorFalda ? { colorFalda: c, colorCorpino: c } : { colorFalda: c })} />
            <Casilla nombre={a.igualar} activo={d.colorCorpino === d.colorFalda} alCambiar={() => pon({ colorCorpino: d.colorCorpino === d.colorFalda ? (d.colorFalda === 'marfil' ? 'champan' : 'marfil') : d.colorFalda })} />
            {d.colorCorpino !== d.colorFalda && <Telas id="t-cc" titulo={a.colorCorpino} color={d.colorCorpino} alElegir={(c) => pon({ colorCorpino: c })} />}
          </section>

          <section id="paso-bordado" {...seccion('bordado')}>
            <h2 id="t-bordado" data-eco="">{a.bordado}</h2>
            <Radios de="t-bordado" clase={e.opciones}>
              {claves(BORDADOS).map((x: Bordado) => <Opcion key={x} nombre={BORDADOS[x][lang]} activo={d.bordado === x} alElegir={() => pon({ bordado: x })}><Croquis parte="bordado" de={x} /></Opcion>)}
            </Radios>
            {d.falda === 'volantes' && d.bordado !== 'liso' && <p className="nota">{a.volantesNota}</p>}
            <h2 id="t-hilo">{a.hilo}</h2>
            <Radios de="t-hilo" clase={e.hilos}>
              {claves(HILOS).map((x: Hilo) => <Carrete key={x} hilo={x} activo={d.hilo === x} alElegir={() => pon({ hilo: x })} />)}
            </Radios>
          </section>

          <section id="paso-extras" {...seccion('extras')}>
            <h2>{a.extras}</h2>
            <div className={e.extras}>
              {claves(EXTRAS).map((x: Extra) => <Casilla key={x} nombre={EXTRAS[x][lang]} detalle={precio(EXTRAS[x].precio)} activo={d.extras[x]} alCambiar={() => pon({ extras: { ...d.extras, [x]: !d.extras[x] } })} />)}
            </div>
            <h2>{t.catalogo.talla}</h2>
            <CintaMetrica modo="radio" etiqueta={t.catalogo.talla} activas={[talla]} alElegir={setTalla} />
          </section>
        </div>

        <footer className={e.pie}>
          <div className={e.suma}>
            <p className={e.resumen}>{describe(d, lang)}</p>
            <Precio n={precioDiseno(d)} nota={a.estimado} clase={e.precio} />
          </div>
          <button type="button" className="etiqueta" onClick={() => void alaBolsa()}>{a.aBolsa}</button>
          <p className={e.mas}>
            <button type="button" className="hilo" onClick={() => void guardar()}>{a.guardar}</button>
            <button type="button" className="hilo" onClick={() => void copiar()}>{a.copiar}</button>
            <button type="button" className="hilo" onClick={() => void descargar()}>{a.descargar}</button>
            <Link className="hilo" href={`${ruta(lang, 'citas')}?motivo=prueba&vestido=diseno&${aConsulta(d)}`}>{a.cita}</Link>
          </p>
        </footer>
      </div>
    </div>
  );
}

function Telas({ id, titulo, color, alElegir }: { id: string; titulo: string; color: Color; alElegir: (c: Color) => void }) {
  const { lang } = useT();
  return (
    <div>
      <h2 id={id}>{titulo} <span>{COLORES[color][lang]}</span></h2>
      <Radios de={id} clase={e.telas}>
        {LISTA_COLORES.map((c) => <Muestra key={c} color={c} tam="grande" modo="radio" activo={c === color} alElegir={() => alElegir(c)} />)}
      </Radios>
    </div>
  );
}
