import type { Bordado, Escote, Falda, Manga } from '@/lib/atelier';

/** Dibujos de patrón para elegir de un vistazo. Trazo fino, como en papel de corte. */
const FALDA: Record<Falda, string[]> = {
  tul: ['M26 8c1 4 7 4 8 0', 'M26 8C22 24 8 30 5 52c16 4 34 4 50 0C52 30 38 24 34 8', 'M27 14C24 30 19 40 17 53M30 14v40M33 14c3 16 8 26 10 39'],
  volantes: ['M26 8c1 4 7 4 8 0', 'M26 8c-3 6-7 9-11 12 4 3 7 1 10 3 3-2 6 2 10 0 3-2 7 0 10-3-4-3-8-6-11-12', 'M15 20c-3 5-5 8-8 11 5 4 9 1 13 4 4-3 7 2 11 1 4 0 7-3 11-1 3-3 7 0 11-4-3-3-5-6-8-11', 'M8 32c-2 6-3 12-5 18 6 5 11 1 16 4 4-2 8 2 11 1 4 0 7-3 11-1 5-3 10 1 16-4-2-6-3-12-5-18'],
  saten: ['M26 8c1 4 7 4 8 0', 'M26 8C23 24 11 32 7 51c5 4 9 0 14 3 5-3 9 1 14-1 6 2 11-1 18-2C49 32 37 24 34 8', 'M27 13c-1 14-9 24-9 39M31 13c4 12-2 26 4 40M33 12c4 12 11 22 11 39'],
  linea: ['M26 8c1 4 7 4 8 0', 'M26 8C24 24 18 38 15 53c10 3 20 3 30 0C42 38 36 24 34 8', 'M28 13c-1 14-4 28-5 40M32 13c1 14 4 28 5 40'],
};
const ESCOTE: Record<Escote, string[]> = {
  corazon: ['M14 22c3-8 11-9 16-1 5-8 13-7 16 1l-5 30c-7 4-15 4-22 0Z', 'M24 25c0 10-1 20-2 28M36 25c0 10 1 20 2 28'],
  recto: ['M14 20h32l-5 32c-7 4-15 4-22 0Z', 'M24 20c0 12-1 22-2 34M36 20c0 12 1 22 2 34'],
  v: ['M14 21c5-2 11 4 16 15 5-11 11-17 16-15l-5 31c-7 4-15 4-22 0Z', 'M14 21c2-7 7-12 11-15M46 21c-2-7-7-12-11-15M25 6h10'],
};
const MANGA: Record<Manga, string[]> = {
  ninguna: ['M20 24c2-6 7-6 10 0 3-6 8-6 10 0l-3 28H23Z', 'M22 6c0 6-9 7-13 11M38 6c0 6 9 7 13 11'],
  caidas: ['M20 28c2-5 7-5 10 0 3-5 8-5 10 0l-3 24H23Z', 'M8 20c8 3 15 5 22 7 7-2 14-4 22-7-1 6-3 9-6 12-6-3-11-4-16-4s-10 1-16 4c-3-3-5-6-6-12Z', 'M9 24c7 2 14 3 21 4 7-1 14-2 21-4'],
  globo: ['M20 24c2-6 7-6 10 0 3-6 8-6 10 0l-3 28H23Z', 'M19 20C10 12 2 20 6 30c2 6 10 6 13 0 2-4 2-7 0-10ZM41 20c9-8 17 0 13 10-2 6-10 6-13 0-2-4-2-7 0-10Z', 'M8 20c1 5 1 9 0 13M13 17c1 6 1 12 0 17M52 20c-1 5-1 9 0 13M47 17c-1 6-1 12 0 17'],
};
const BORDADO: Record<Bordado, string[]> = {
  liso: ['M8 50c14 4 30 4 44 0', 'M12 14c-1 12-2 24-4 36M48 14c1 12 2 24 4 36'],
  floral: ['M8 50c14 4 30 4 44 0', 'M18 48c0-10 3-18 1-28M19 34c-5 0-7-3-7-7 5 0 7 3 7 7Zm0-6c5 0 7-3 7-7-5 0-7 3-7 7Z', 'M40 42c-3-6 3-9 4-4 4-3 8 2 3 5 4 4-1 8-4 5-2 5-8 2-5-3-6 0-5-7 2-3Z', 'M42 34c0-6-2-10 0-16'],
  roleos: ['M8 52c14 4 30 4 44 0M9 48c14 4 28 4 42 0', 'M30 44c-1-10-14-14-16-5-1 6 7 8 8 3M30 44c1-10 14-14 16-5 1 6-7 8-8 3M30 44V22', 'M30 22c-4-3-3-8 0-11 3 3 4 8 0 11Z'],
  flores: ['M8 50c14 4 30 4 44 0', 'M20 38c-3-6 3-9 4-4 4-3 8 2 3 5 4 4-1 8-4 5-2 5-8 2-5-3-6 0-5-7 2-3Z', 'M37 24c-2-4 2-6 3-3 3-2 6 1 2 4 3 3-1 6-3 3-1 4-6 2-4-2-4 0-3-5 2-2Z', 'M42 44c-2-4 2-6 3-3 3-2 5 1 2 4 3 3-1 6-3 3-1 3-6 1-4-2-4 0-3-5 2-2Z'],
};
const DIBUJOS = { falda: FALDA, escote: ESCOTE, manga: MANGA, bordado: BORDADO } as const;

type Parte = keyof typeof DIBUJOS;
export function Croquis<P extends Parte>({ parte, de }: { parte: P; de: keyof (typeof DIBUJOS)[P] }) {
  const trazos = (DIBUJOS[parte] as Record<string, string[]>)[de as string] ?? [];
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
      {trazos.map((d, i) => <path key={i} d={d} opacity={i && i === trazos.length - 1 && parte !== 'bordado' ? 0.5 : 1} />)}
    </svg>
  );
}
