'use client';

import Link from 'next/link';
import { LienzoVestido } from '@/components/atelier/LienzoVestido';
import { Muestra } from '@/components/base/Muestra';
import { Radios } from '@/components/base/Radios';
import { useT } from '@/components/base/Textos';
import { aConsulta, DISENO_INICIAL, HILOS, type Diseno, type Hilo, type Lado } from '@/lib/atelier';
import type { Color } from '@/lib/colores';
import { ruta } from '@/lib/rutas';
import { useBorrador } from '@/lib/traduccion';
import { Carrete } from '@/components/atelier/Carrete';
import e from './prueba.module.css';

const TELAS: Color[] = ['champan', 'marfil', 'rosa', 'vino', 'noche', 'esmeralda', 'lavanda', 'negro'];

/** El atelier en pequeño: dos decisiones bastan para entender de qué se trata. */
export function PruebaColor() {
  const { t, lang } = useT();
  const [d, setD] = useBorrador<Diseno>('portada.diseno', DISENO_INICIAL);
  const [lado, setLado] = useBorrador<Lado>('portada.lado', 'f');
  return (
    <section className={e.prueba} aria-labelledby="prueba">
      <LienzoVestido diseno={d} lado={lado} clase={e.lienzo} />
      <div className={e.texto}>
        <h2 id="prueba" className="t-2xl">{t.home.prueba}</h2>
        <p className="t-l">{t.home.pruebaTexto}</p>
        <div className={e.grupo}>
          <h3 id="prueba-tela" className={e.rotulo}>{t.atelier.colorFalda}</h3>
          <Radios de="prueba-tela" clase={e.telas}>
            {TELAS.map((c) => (
              <Muestra key={c} color={c} tam="grande" modo="radio" activo={d.colorFalda === c} alElegir={() => setD({ ...d, colorFalda: c, colorCorpino: c })} />
            ))}
          </Radios>
        </div>
        <div className={e.fila}>
          <div>
            <h3 id="prueba-hilo" className={e.rotulo}>{t.atelier.hilo}</h3>
            <Radios de="prueba-hilo" clase={e.hilos}>
              {(Object.keys(HILOS) as Hilo[]).map((h) => <Carrete key={h} hilo={h} activo={d.hilo === h} alElegir={() => setD({ ...d, hilo: h })} />)}
            </Radios>
          </div>
          <div role="group" aria-label={t.atelier.lado} className={e.lados}>
            {(['f', 'b'] as const).map((l) => (
              <button key={l} type="button" className="hilo" aria-pressed={lado === l} onClick={() => setLado(l)}>{l === 'f' ? t.atelier.frente : t.atelier.espalda}</button>
            ))}
          </div>
        </div>
        <Link href={`${ruta(lang, 'atelier')}?${aConsulta(d)}`} className="etiqueta">{t.home.abrir}</Link>
        <p className="nota">{t.comun.ilustrativa}</p>
      </div>
    </section>
  );
}
