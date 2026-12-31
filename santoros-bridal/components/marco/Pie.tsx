import Link from 'next/link';
import { Encaje } from '@/components/base/Encaje';
import type { Diccionario } from '@/content/es';
import type { Idioma } from '@/lib/i18n';
import { NEGOCIO } from '@/lib/negocio';
import { ruta, type Ruta } from '@/lib/rutas';
import e from './marco.module.css';

const EXPLORA = ['vestidos', 'atelier', 'eventos', 'paquetes', 'citas', 'favoritos'] as const satisfies Ruta[];

export function Pie({ t, lang }: { t: Diccionario; lang: Idioma }) {
  const fuera = { target: '_blank', rel: 'noopener noreferrer' } as const;
  return (
    <footer className={e.pie} data-tono="noche">
      <div className={e.pieEncaje}><Encaje hacia="noche" alto="bajo" /></div>
      <div className={e.pieRejilla}>
        <p className={e.pieMarca} aria-hidden="true">Santoro<span className={e.apostrofo}>’</span>s</p>
        <div>
          <h2 className={e.pieTitulo}>{t.pie.visita}</h2>
          <address>
            <a href={NEGOCIO.mapa} {...fuera}>{NEGOCIO.calle}<br />{NEGOCIO.ciudad}</a><br />
            <a href={NEGOCIO.tel} className="cifra">{NEGOCIO.telefono}</a><br />
            <a href={`mailto:${NEGOCIO.correo}`}>{t.pie.correo}</a>
          </address>
        </div>
        <nav aria-labelledby="pie-explora">
          <h2 id="pie-explora" className={e.pieTitulo}>{t.pie.explora}</h2>
          <ul>{EXPLORA.map((r) => <li key={r}><Link href={ruta(lang, r)}>{t.nav[r]}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className={e.pieTitulo}>{t.pie.siguenos}</h2>
          <ul>
            <li><a href={NEGOCIO.instagram} {...fuera}>{t.pie.instagram}</a></li>
            <li><a href={NEGOCIO.facebook} {...fuera}>{t.pie.facebook}</a></li>
            <li><a href={NEGOCIO.web} {...fuera}>{t.pie.pagina}</a></li>
          </ul>
          <h2 className={e.pieTitulo}>{t.pie.tienda}</h2>
          <ul>
            <li><Link href={ruta(lang, 'panel')}>{t.nav.panel}</Link></li>
            <li><Link href={ruta(lang, 'prototipo')}>{t.cinta.datos}</Link></li>
          </ul>
        </div>
      </div>
      <p className={`nota ${e.legal}`}>{t.pie.legal} {t.cinta.marca}.</p>
    </footer>
  );
}
