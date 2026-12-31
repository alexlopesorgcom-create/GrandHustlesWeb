import Link from 'next/link';
import { ViewTransition } from 'react';
import { FotoVestido } from '@/components/base/Foto';
import type { Diccionario } from '@/content/es';
import { vecinos } from '@/lib/catalogo';
import type { Idioma } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import e from './ficha.module.css';

/** El anterior y el siguiente del perchero. La fotografía viaja hasta su ficha. */
export function Vecinos({ slug, t, lang }: { slug: string; t: Diccionario; lang: Idioma }) {
  return (
    <nav className={e.vecinos} aria-labelledby="vecinos">
      <h2 id="vecinos" className="t-2xl">{t.ficha.otros}</h2>
      <ul>
        {vecinos(slug).map((v, i) => (
          <li key={v.slug}>
            <Link href={ruta(lang, 'vestidos', `/${v.slug}`)}>
              <ViewTransition name={`vestido-${v.slug}`} share="vestido" default="none">
                <div className={e.vecinoFoto}><FotoVestido slug={v.slug} color={v.colores[0]} alt="" sizes="(max-width: 700px) 46vw, 40vw" /></div>
              </ViewTransition>
              <span className="nota">{i ? t.comun.siguiente : t.comun.anterior}</span>
              <span className="t-xl">{v.nombre}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
