import Link from 'next/link';
import { Pagina } from '@/components/base/Pagina';
import { Galeria } from '@/components/eventos/Galeria';
import e from '@/components/eventos/eventos.module.css';
import { diccionario } from '@/lib/diccionarios';
import { NEGOCIO } from '@/lib/negocio';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';
import { ruta } from '@/lib/rutas';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { nav, eventos } = diccionario(lang);
  return metadatos(lang, 'eventos', nav.eventos, eventos.intro);
}

export default async function Eventos({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const t = diccionario(lang);
  return (
    <Pagina tono="noche">
      <header className={e.cabeza}>
        <h1 className="t-3xl">{t.eventos.titulo}</h1>
        <div>
          <p className="t-l">{t.eventos.intro}</p>
          <p className="nota">{t.eventos.nota}</p>
          <p><a href={NEGOCIO.portafolio} target="_blank" rel="noopener noreferrer" className="hilo">{t.eventos.reales}</a></p>
        </div>
      </header>
      <Galeria />
      <section className={e.final} aria-labelledby="final">
        <h2 id="final" className="t-2xl">{t.paquetes.titulo}</h2>
        <p className="acciones">
          <Link href={ruta(lang, 'paquetes')} className="etiqueta">{t.eventos.cotizar}</Link>
          <Link href={`${ruta(lang, 'citas')}?motivo=evento`} className="hilo">{t.paquetes.cita}</Link>
        </p>
      </section>
    </Pagina>
  );
}
