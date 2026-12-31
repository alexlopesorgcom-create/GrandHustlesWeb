/** Trazos de un solo hilo: mismo grosor y extremos redondeados. */
const TRAZOS = {
  corazon: 'M12 20.2C7.2 16.6 3.4 13.3 3.4 9.1c0-2.6 1.9-4.4 4.3-4.4 1.9 0 3.4 1.1 4.3 3 .9-1.9 2.4-3 4.3-3 2.4 0 4.3 1.8 4.3 4.4 0 4.2-3.8 7.5-8.6 11.1Z',
  bolsa: 'M5 8.5h14l1 12H4l1-12Zm3.6 0V7a3.4 3.4 0 0 1 6.8 0v1.5',
  menu: 'M3 8c3-1.6 6-1.6 9 0s6 1.6 9 0M3 16c3-1.6 6-1.6 9 0s6 1.6 9 0',
  cerrar: 'm5.5 5.5 13 13m0-13-13 13',
  izquierda: 'M14.5 5 7.5 12l7 7',
  derecha: 'm9.5 5 7 7-7 7',
  ampliar: 'M14.5 4H20v5.5M9.5 20H4v-5.5M20 4l-6.5 6.5M4 20l6.5-6.5',
  mas: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  deshacer: 'M8.5 5 4.5 9l4 4M5 9h9.2a5 5 0 0 1 0 10H9',
  dado: 'M4 7.2c2.7-1.9 5.3-1.9 8 0s5.3 1.9 8 0M12 11v9m0-9c-2.8 0-4.6 1.2-5.4 3.6M12 11c2.8 0 4.6 1.2 5.4 3.6',
  enlace: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1',
  bajar: 'M12 4v11.500m0 0 4.500-4.500M12 15.500 7.500 11M5 20h14',
  filtros: 'M4 7h9m5 0h2M4 17h2m5 0h9M15.500 4.800v4.400M8.500 14.800v4.400',
  aguja: 'M20 4 6.500 17.500M20 4c-1.500-.2-2.700.300-3.300 1.300M20 4c.2 1.500-.3 2.700-1.300 3.300M6.500 17.500C5 19 3.500 19.500 3.500 20.500',
  check: 'M6 6l12 12M18 6 6 18',
} as const;

export function Icono({ de, tam = 22, lleno = false }: { de: keyof typeof TRAZOS; tam?: number; lleno?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24" width={tam} height={tam} aria-hidden="true" focusable="false"
      fill={lleno ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.35} strokeLinecap="round" strokeLinejoin="round"
    >
      <path d={TRAZOS[de]} />
    </svg>
  );
}
