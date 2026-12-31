import Link from 'next/link';
import type { Diccionario } from '@/content/es';
import type { Idioma } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import e from './marco.module.css';

/** Identificación permanente del prototipo. */
export function Cinta({ t, lang }: { t: Diccionario; lang: Idioma }) {
  return (
    <aside className={e.cinta} data-capa="cinta" aria-label={t.cinta.marca}>
      <p>{t.cinta.marca}</p>
      <Link href={ruta(lang, 'prototipo')}>
        <span className={e.largo}>{t.cinta.datos}</span>
        <span className={e.corto}>{t.cinta.corto}</span>
      </Link>
    </aside>
  );
}
