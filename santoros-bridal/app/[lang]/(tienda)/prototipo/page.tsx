import { Pagina } from '@/components/base/Pagina';
import { PuntoCruz } from '@/components/base/Muestra';
import { BorrarDatos } from '@/components/prototipo/BorrarDatos';
import e from '@/components/prototipo/prototipo.module.css';
import { diccionario } from '@/lib/diccionarios';
import { NEGOCIO } from '@/lib/negocio';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { prototipo } = diccionario(lang);
  return metadatos(lang, 'prototipo', prototipo.titulo, prototipo.intro);
}

export default async function Prototipo({ params }: ConIdioma) {
  const t = diccionario(await idiomaDe(params));
  const p = t.prototipo;
  const fuera = { target: '_blank', rel: 'noopener noreferrer', className: 'hilo' } as const;
  return (
    <Pagina clase={e.pagina}>
      <header className={e.cabeza}>
        <h1 className="t-3xl">{p.titulo}</h1>
        <p className="t-l">{p.intro}</p>
      </header>
      <div className={e.dos}>
        <section aria-labelledby="real">
          <h2 id="real" className="t-2xl">{p.real}</h2>
          <ul>{p.reales.map((x) => <li key={x}><PuntoCruz /><span>{x}</span></li>)}</ul>
        </section>
        <section aria-labelledby="simulado" className={e.simulado}>
          <h2 id="simulado" className="t-2xl">{p.sim}</h2>
          <ul>{p.simulados.map((x) => <li key={x}><i aria-hidden="true" /><span>{x}</span></li>)}</ul>
        </section>
      </div>
      <div className={e.resto}>
        <section><h2 className="t-xl">{p.img}</h2><p>{p.imgTexto}</p></section>
        <section><h2 className="t-xl">{p.datos}</h2><p>{p.datosTexto}</p><BorrarDatos /></section>
        <section><h2 className="t-xl">{p.marca}</h2><p>{p.marcaTexto}</p></section>
        <section>
          <h2 className="t-xl">{p.contacto}</h2>
          <address>{NEGOCIO.nombre}<br />{NEGOCIO.calle}<br />{NEGOCIO.ciudad}<br /><a href={NEGOCIO.tel} className="cifra">{NEGOCIO.telefono}</a><br /><a href={`mailto:${NEGOCIO.correo}`}>{NEGOCIO.correo}</a></address>
          <p className={e.enlaces}><a href={NEGOCIO.web} {...fuera}>{t.pie.pagina}</a><a href={NEGOCIO.portafolio} {...fuera}>{t.pie.portafolio}</a><a href={NEGOCIO.instagram} {...fuera}>{t.pie.instagram}</a><a href={NEGOCIO.facebook} {...fuera}>{t.pie.facebook}</a></p>
        </section>
      </div>
    </Pagina>
  );
}
