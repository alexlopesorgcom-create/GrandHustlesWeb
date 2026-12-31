import type { CSSProperties } from 'react';
import type { Color } from '@/lib/colores';
import { vestido, type Vista } from '@/lib/catalogo';

interface FotoProps {
  /** Ruta sin ancho ni extensión: /img/eventos/arcos */
  base: string;
  anchos: readonly number[];
  ancho: number;
  alto: number;
  alt: string;
  sizes: string;
  prioridad?: boolean;
  clase?: string;
  style?: CSSProperties;
}

/** AVIF por anchos con respaldo WebP. Las dimensiones reservan el espacio y evitan saltos. */
export function Foto({ base, anchos, ancho, alto, alt, sizes, prioridad, clase = 'foto', style }: FotoProps) {
  const respaldo = anchos[Math.min(1, anchos.length - 1)]!;
  return (
    <picture>
      <source type="image/avif" srcSet={anchos.map((w) => `${base}-${w}.avif ${w}w`).join(', ')} sizes={sizes} />
      <img
        src={`${base}-${respaldo}.webp`} width={ancho} height={alto} alt={alt} className={clase} style={style}
        loading={prioridad ? 'eager' : 'lazy'} fetchPriority={prioridad ? 'high' : undefined} decoding={prioridad ? 'sync' : 'async'} draggable={false}
      />
    </picture>
  );
}

const DE_LEJOS = [480, 810] as const;
const DE_CERCA = [480, 810, 1080] as const;

export function FotoVestido({ slug, color, vista = 'front', ...resto }: { slug: string; color: Color; vista?: Vista } & Omit<FotoProps, 'base' | 'anchos' | 'ancho' | 'alto'>) {
  const principal = vestido(slug)?.colores[0] === color;
  return <Foto base={`/img/vestidos/${slug}-${color}-${vista}`} anchos={principal ? DE_CERCA : DE_LEJOS} ancho={1080} alto={1440} {...resto} />;
}
