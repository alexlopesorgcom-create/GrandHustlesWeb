import type { Texto } from './i18n.ts';

/** Servicios e importes de ejemplo. La tienda definirá los suyos. */
export interface Servicio extends Texto {
  fijo: number;
  porInvitado: number;
  detalle: Texto;
}
const s = (es: string, en: string, fijo: number, porInvitado: number, des: string, den: string): Servicio => ({
  es, en, fijo, porInvitado, detalle: { es: des, en: den },
});
export const SERVICIOS = {
  vestido: s('Vestido y prueba', 'Gown and fitting', 1500, 0, 'Un vestido de la colección y sus ajustes', 'One gown from the collection, with alterations'),
  salon: s('Salón', 'Venue', 2400, 6, 'Renta del espacio, mesas y sillas', 'Space rental, tables and chairs'),
  flores: s('Flores y montaje', 'Flowers and styling', 950, 5, 'Centros de mesa, arco de entrada y velas', 'Centerpieces, entrance arch and candles'),
  banquete: s('Banquete', 'Catering', 300, 34, 'Tres tiempos, bebidas y servicio', 'Three courses, drinks and service'),
  pastel: s('Pastel', 'Cake', 260, 3, 'Cuatro pisos con flores a juego', 'Four tiers with matching flowers'),
  musica: s('Música y luces', 'Music and lighting', 1100, 0, 'DJ, sonido e iluminación de pista', 'DJ, sound and dance floor lighting'),
  foto: s('Foto y video', 'Photo and video', 1450, 0, 'Cobertura de la misa al último baile', 'Coverage from the ceremony to the last dance'),
  vals: s('Coreografía del vals', 'Waltz choreography', 520, 0, 'Ensayos con la corte de honor', 'Rehearsals with the court of honor'),
} satisfies Record<string, Servicio>;
export type ServicioId = keyof typeof SERVICIOS;
export const LISTA_SERVICIOS = Object.keys(SERVICIOS) as ServicioId[];

export const SALONES = {
  arcos: { es: 'Salón de los arcos', en: 'Hall of arches', factor: 1.0 },
  patio: { es: 'Patio de los naranjos', en: 'Orange tree courtyard', factor: 0.92 },
  jardin: { es: 'Invernadero', en: 'Glasshouse', factor: 1.12 },
  negro: { es: 'Salón negro', en: 'Black hall', factor: 1.2 },
} satisfies Record<string, Texto & { factor: number }>;
export type SalonId = keyof typeof SALONES;

export interface Cotizacion {
  nombre: string;
  fecha: string;
  invitados: number;
  salon: SalonId;
  servicios: ServicioId[];
}
export const PRESETS: Record<'intimo' | 'clasico' | 'gala', Pick<Cotizacion, 'invitados' | 'servicios'>> = {
  intimo: { invitados: 60, servicios: ['vestido', 'flores', 'pastel'] },
  clasico: { invitados: 120, servicios: ['vestido', 'salon', 'flores', 'banquete', 'pastel', 'musica'] },
  gala: { invitados: 200, servicios: [...LISTA_SERVICIOS] },
};
export const INVITADOS = { min: 40, max: 300, paso: 10 } as const;

export const importe = (id: ServicioId, invitados: number, salon: SalonId): number => {
  const x = SERVICIOS[id];
  return Math.round((x.fijo + x.porInvitado * invitados) * (id === 'salon' ? SALONES[salon].factor : 1));
};
export const total = (c: Pick<Cotizacion, 'invitados' | 'servicios' | 'salon'>): number =>
  c.servicios.reduce((t, id) => t + importe(id, c.invitados, c.salon), 0);
