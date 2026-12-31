import Link from 'next/link';
import { FotoVestido } from '@/components/base/Foto';
import { altVestido } from '@/components/catalogo/textos';
import type { Diccionario } from '@/content/es';
import { vestido, type Vista } from '@/lib/catalogo';
import { con, type Idioma } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import e from './deCerca.module.css';

/** Hacia dónde se acerca la cámara en cada vestido y qué detalle espera al llegar. */
const ENFOQUE: Record<string, { vista: Vista; origen: string }> = {
  granada: { vista: 'hem', origen: '50% 84%' },
  azahar: { vista: 'bod', origen: '50% 34%' },
  obsidiana: { vista: 'hem', origen: '50% 86%' },
};

/** Tres acercamientos: del vestido completo al detalle, al ritmo del desplazamiento. */
export function DeCerca({ t, lang }: { t: Diccionario; lang: Idioma }) {
  return (
    <section className={e.seccion} aria-labelledby="de-cerca">
      <h2 id="de-cerca" className={`t-3xl ${e.titulo}`}>{t.home.cerca}</h2>
      {t.home.detalles.map((d) => {
        const v = vestido(d.slug)!;
        const { vista, origen } = ENFOQUE[d.slug]!;
        const color = v.colores[0];
        return (
          <article key={d.slug} className={e.detalle}>
            <div className={e.pista}>
              <div className={e.lupa} style={{ '--origen': origen } as React.CSSProperties}>
                <div className={e.cerca}><FotoVestido slug={v.slug} color={color} vista={vista} alt={altVestido(v, color, vista, lang, t)} sizes="(max-width: 800px) 100vw, 56vw" /></div>
                <div className={e.lejos} aria-hidden="true"><FotoVestido slug={v.slug} color={color} alt="" sizes="(max-width: 800px) 100vw, 56vw" /></div>
              </div>
            </div>
            <div className={e.texto}>
              <h3 className="t-2xl">{d.t}</h3>
              <p className="t-l">{d.d}</p>
              <Link href={ruta(lang, 'vestidos', `/${v.slug}`)} className="hilo">{con(t.home.verVestido, { nombre: v.nombre })}</Link>
              <p className="nota">{t.comun.ilustrativa}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
