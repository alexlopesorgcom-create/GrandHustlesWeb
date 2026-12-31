import type { CSSProperties } from 'react';
import type { Color } from '@/lib/colores';
import { anchosDe, type Vista } from '@/lib/catalogo';

interface FotoProps {
  /** Ruta sin ancho ni extensión: /img/eventos/arcos */
  base: string;
  anchos: readonly number[];
  ancho: number;
  alto: number;
  alt: string;
  sizes: string;
  /** Otro encuadre de la misma escena para un teléfono en vertical. */
  vertical?: { base: string; anchos: readonly number[]; sizes: string };
  /** `true`: se ve al abrir la página. `baja`: aún no se ve, pero conviene tenerla lista. */
  prioridad?: boolean | 'baja';
  clase?: string;
  style?: CSSProperties;
}

const juego = (base: string, anchos: readonly number[]) => anchos.map((w) => `${base}-${w}.avif ${w}w`).join(', ');

/** AVIF por anchos con respaldo WebP. Las dimensiones reservan el espacio y evitan saltos. */
export function Foto({ base, anchos, ancho, alto, alt, sizes, vertical, prioridad, clase = 'foto', style }: FotoProps) {
  const respaldo = anchos[Math.min(1, anchos.length - 1)]!;
  return (
    <picture>
      {vertical && <source media="(max-width: 800px) and (max-aspect-ratio: 4/5)" type="image/avif" srcSet={juego(vertical.base, vertical.anchos)} sizes={vertical.sizes} />}
      <source type="image/avif" srcSet={juego(base, anchos)} sizes={sizes} />
      <img
        src={`${base}-${respaldo}.webp`} width={ancho} height={alto} alt={alt} className={clase} style={style}
        loading={prioridad ? 'eager' : 'lazy'} fetchPriority={prioridad === 'baja' ? 'low' : prioridad ? 'high' : undefined} decoding={prioridad === true ? 'sync' : 'async'} draggable={false}
      />
    </picture>
  );
}

export function FotoVestido({ slug, color, vista = 'front', ...resto }: { slug: string; color: Color; vista?: Vista } & Omit<FotoProps, 'base' | 'anchos' | 'ancho' | 'alto'>) {
  return <Foto base={`/img/vestidos/${slug}-${color}-${vista}`} anchos={anchosDe(slug, color, vista)} ancho={1080} alto={1440} {...resto} />;
}
