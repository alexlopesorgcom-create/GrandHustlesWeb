import Link from 'next/link';
import { Encaje } from '@/components/base/Encaje';
import { Foto } from '@/components/base/Foto';
import type { Diccionario } from '@/content/es';
import { ARCOS_VERTICAL, ESCENAS } from '@/lib/eventos';
import type { Idioma } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import e from './noche.module.css';

/** Del probador al salón: la luz cambia y aparecen los montajes. */
export function Noche({ t, lang }: { t: Diccionario; lang: Idioma }) {
  const { lugares, escenas } = t.eventos;
  return (
    <section className={e.noche} data-tono="noche" aria-labelledby="noche">
      <div className={e.salon}>
        {/* La fotografía sobresale por arriba y abajo para poder deslizarse: se dibuja más ancha que la pantalla. */}
        <Foto {...ESCENAS.arcos} alt={`${lugares.arcos.t}. ${lugares.arcos.d}`} sizes="max(100vw, min(186vh, 134vw))" clase="foto-noche" vertical={{ ...ARCOS_VERTICAL, sizes: 'max(100vw, 64vh)' }} />
        <h2 id="noche" className={`t-3xl ${e.titulo}`}>{t.home.noche}</h2>
      </div>
      <div className={e.rejilla}>
        <figure className={e.entrada}>
          <Foto {...ESCENAS.entrada} alt={escenas.entrada.d} sizes="(max-width: 800px) 70vw, 34vw" clase="foto-noche" />
          <figcaption className="nota">{escenas.entrada.t}</figcaption>
        </figure>
        <div className={e.texto}>
          <p className="t-xl">{t.home.nocheTexto}</p>
          <div className="acciones">
            <Link href={ruta(lang, 'eventos')} className="etiqueta">{t.home.verEventos}</Link>
            <Link href={ruta(lang, 'paquetes')} className="hilo">{t.home.armar}</Link>
          </div>
          <p className="nota">{t.eventos.nota}</p>
        </div>
        <figure className={e.mesa}>
          <Foto {...ESCENAS.mesa} alt={escenas.mesa.d} sizes="(max-width: 800px) 100vw, 48vw" clase="foto-noche" />
          <figcaption className="nota">{escenas.mesa.t}</figcaption>
        </figure>
      </div>
      <Encaje hacia="dia" />
    </section>
  );
}
