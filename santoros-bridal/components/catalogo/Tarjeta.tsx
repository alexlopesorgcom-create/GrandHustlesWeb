'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Espera } from '@/components/base/Espera';
import { FotoVestido } from '@/components/base/Foto';
import { FotoViajera } from '@/components/base/FotoViajera';
import { Muestra } from '@/components/base/Muestra';
import { Precio } from '@/components/base/Precio';
import { useT } from '@/components/base/Textos';
import type { Vestido } from '@/lib/catalogo';
import { COLORES, type Color } from '@/lib/colores';
import { con } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import { Favorito } from './Favorito';
import { altVestido } from './textos';
import e from './tarjeta.module.css';

interface Props {
  v: Vestido;
  sizes: string;
  prioridad?: boolean;
  /** Color que piden los filtros; si no hay, el principal. */
  color?: Color;
}

/** Tarjeta de vestido: cambia de color ahí mismo y, al pasar el cursor, se da la vuelta. */
export function Tarjeta({ v, sizes, prioridad, color: pedido }: Props) {
  const { t, lang } = useT();
  const [elegido, setElegido] = useState<Color | null>(null);
  const [asomada, setAsomada] = useState(false);
  const color = elegido ?? pedido ?? v.colores[0];
  const principal = color === v.colores[0];
  const href = `${ruta(lang, 'vestidos', `/${v.slug}`)}${principal ? '' : `?color=${color}`}`;
  return (
    <article className={e.tarjeta} onPointerEnter={(ev) => ev.pointerType === 'mouse' && setAsomada(true)}>
      <div className={e.marco}>
        <Link href={href} className={e.foto} tabIndex={-1} aria-hidden="true">
          <FotoViajera slug={v.slug}>
            <div className={e.capas}>
              <FotoVestido key={color} slug={v.slug} color={color} alt="" sizes={sizes} prioridad={prioridad} clase={`foto ${elegido ? e.tinte : ''}`} />
              {asomada && principal && <span className={e.vuelta}><FotoVestido slug={v.slug} color={color} vista="back" alt="" sizes={sizes} /></span>}
            </div>
          </FotoViajera>
          <Espera />
        </Link>
        <Favorito slug={v.slug} nombre={v.nombre} />
      </div>
      <div className={e.datos}>
        <h3 className={e.nombre}>
          <Link href={href} aria-label={`${v.nombre}. ${altVestido(v, color, 'front', lang, t)}`}>{v.nombre}<Espera /></Link>
        </h3>
        <p className={e.linea}>{v.linea[lang]}</p>
        <div className={e.ultima}>
          <Precio n={v.precio} nota={t.comun.muestra} clase={e.precio} />
          <div className={e.colores} role="group" aria-label={t.comun.color}>
            {v.colores.map((c) => (
              <Muestra key={c} color={c} tam="chica" activo={c === color} alElegir={() => setElegido(c)} etiqueta={con(t.catalogo.verColor, { color: COLORES[c][lang].toLowerCase() })} />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
