'use client';

import Link from 'next/link';
import { useT } from '@/components/base/Textos';
import { useDemo, useMontado } from '@/lib/almacen';
import { clave, fechaLarga, horasLibres, sumaDias } from '@/lib/fechas';
import { con, type Idioma } from '@/lib/i18n';
import { NEGOCIO } from '@/lib/negocio';
import { ruta } from '@/lib/rutas';
import e from './visita.module.css';

/** Dirección y teléfono reales; los próximos días abren el calendario de demostración. */
export function Visita() {
  const { t, lang } = useT();
  return (
    <section className={e.visita} aria-labelledby="visita">
      <h2 id="visita" className="t-3xl">{t.home.visita}</h2>
      <div className={e.rejilla}>
        <address className={e.lugar}>
          <p className={`t-2xl ${e.direccion}`}>{NEGOCIO.calle}<br />{NEGOCIO.ciudad}</p>
          <p className="acciones">
            <a href={NEGOCIO.mapa} target="_blank" rel="noopener noreferrer" className="hilo">{t.home.llegar}</a>
            <a href={NEGOCIO.tel} className="hilo" aria-label={`${t.home.llamar}: ${NEGOCIO.telefono}`}><span className="cifra">{NEGOCIO.telefono}</span></a>
          </p>
        </address>
        <div className={e.cita}>
          <p className="t-l">{t.home.visitaTexto}</p>
          <Dias lang={lang} />
          <Link href={ruta(lang, 'citas')} className="etiqueta">{t.nav.citas}</Link>
        </div>
      </div>
    </section>
  );
}

function Dias({ lang }: { lang: Idioma }) {
  const { t } = useT();
  const enNavegador = useMontado();
  const ocupadas = useDemo((d) => d.citas);
  if (!enNavegador) return <ul className={e.dias} aria-hidden="true">{[0, 1, 2, 3].map((i) => <li key={i} className={e.hueco} />)}</ul>;
  const tomadas = ocupadas.filter((c) => c.estado !== 'cancelada').map((c) => `${c.fecha} ${c.hora}`);
  const dias = Array.from({ length: 14 }, (_, i) => clave(sumaDias(new Date(), i + 1)))
    .map((k) => ({ k, n: horasLibres(k, tomadas).length }))
    .filter((d) => d.n > 0)
    .slice(0, 4);
  return (
    <ul className={e.dias}>
      {dias.map(({ k, n }) => (
        <li key={k}>
          <Link href={`${ruta(lang, 'citas')}?fecha=${k}`}>
            <span className="t-l">{fechaLarga(k, lang)}</span>
            <span className="nota">{con(t.citas.libres, { n })}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
