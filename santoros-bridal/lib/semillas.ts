import type { Articulo, Cita, CotizacionGuardada, Pedido } from './almacen.ts';
import { TALLAS, VESTIDOS } from './catalogo.ts';
import { clave, HORAS, horasLibres, sumaDias } from './fechas.ts';
import { ENVIO } from './negocio.ts';
import { LISTA_SERVICIOS, PRESETS, total, type SalonId } from './paquetes.ts';

/**
 * Registros simulados del panel. Se calculan a partir de la fecha de hoy, así la demo
 * siempre parece reciente. Las personas son ficticias: nombre de pila e inicial.
 */
const NOMBRES = [
  'Valeria M.', 'Ximena R.', 'Camila O.', 'Renata L.', 'Regina C.', 'Dulce P.', 'Natalia V.', 'Fernanda S.', 'Itzel G.', 'Mariana T.', 'Daniela H.', 'Aitana B.',
  'Paola N.', 'Abril E.', 'Romina D.', 'Lucía F.', 'Yaretzi A.', 'Emilia J.', 'Zoé Q.', 'Montserrat I.',
];
/** Número estable a partir de un texto. */
export const azar = (s: string): number => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
};
const de = <T,>(l: readonly T[], s: string): T => l[Math.floor(azar(s) * l.length)]!;

export const SEMANAS = 12;
export const lunesDe = (d: Date) => sumaDias(d, -((d.getDay() + 6) % 7));

/** Pedidos de las últimas doce semanas; cuanto más antiguo, más avanzado. */
export const pedidosSimulados = (hoy: Date): Pedido[] => {
  const lista: Pedido[] = [];
  const inicio = sumaDias(lunesDe(hoy), -7 * (SEMANAS - 1));
  const fin = clave(hoy);
  for (let s = 0; s < SEMANAS; s++) {
    // La temporada crece hacia el final, con semanas flojas de por medio.
    const cuantos = 2 + Math.round(azar(`s${s}`) * 3 + (s / SEMANAS) * 2);
    for (let i = 0; i < cuantos; i++) {
      const semilla = `${s}-${i}`;
      const fecha = clave(sumaDias(inicio, s * 7 + Math.floor(azar(`d${semilla}`) * 7)));
      if (fecha > fin) continue;
      const v = de(VESTIDOS, `v${semilla}`);
      const dias = SEMANAS * 7 - s * 7;
      const suerte = azar(`e${semilla}`);
      const articulos: Articulo[] = [{ id: `S-${semilla}`, tipo: 'vestido', slug: v.slug, color: v.colores[Math.floor(azar(`c${semilla}`) * v.colores.length)]!, talla: TALLAS[1 + Math.floor(azar(`t${semilla}`) * 9)]!, cantidad: 1, precio: v.precio }];
      const entrega = azar(`x${semilla}`) < 0.72 ? 'tienda' : 'domicilio';
      lista.push({
        id: '', fecha, nombre: de(NOMBRES, `n${semilla}`), articulos, entrega,
        total: v.precio + (entrega === 'domicilio' ? ENVIO : 0),
        estado: dias > 49 ? 'entregado' : dias > 28 ? (suerte < 0.55 ? 'entregado' : 'listo') : dias > 10 ? (suerte < 0.75 ? 'taller' : 'listo') : suerte < 0.45 ? 'nuevo' : 'taller',
      });
    }
  }
  // Numerados por fecha, del más reciente al más antiguo.
  return lista.toSorted((a, b) => a.fecha.localeCompare(b.fecha)).map((p, i) => ({ ...p, id: `P-${1041 + i}` })).reverse();
};

/** Las citas simuladas son exactamente las horas que el calendario público muestra ocupadas. */
export const citasSimuladas = (hoy: Date): Cita[] => {
  const lista: Cita[] = [];
  const ahora = clave(hoy);
  for (let i = -14; i <= 45; i++) {
    const fecha = clave(sumaDias(hoy, i));
    const libres = horasLibres(fecha);
    if (!libres.length) continue;
    for (const hora of HORAS) {
      if (libres.includes(hora)) continue;
      const s = `${fecha}${hora}`;
      const suerte = azar(`m${s}`);
      lista.push({
        id: `C-${fecha.slice(5).replace('-', '')}${hora.slice(0, 2)}`, fecha, hora, nombre: de(NOMBRES, s),
        motivo: suerte < 0.62 ? 'prueba' : suerte < 0.84 ? 'medidas' : 'evento',
        vestido: suerte < 0.84 ? de(VESTIDOS, `w${s}`).slug : undefined,
        estado: fecha < ahora ? 'realizada' : azar(`p${s}`) < 0.36 ? 'pendiente' : 'confirmada',
      });
    }
  }
  // Siempre hay algo que confirmar entre las primeras visitas de la agenda.
  const futuras = lista.filter((c) => c.fecha >= ahora);
  for (const i of [1, 4]) if (futuras[i]) futuras[i].estado = 'pendiente';
  return lista;
};

export const cotizacionesSimuladas = (hoy: Date): CotizacionGuardada[] =>
  ([
    ['Ximena R.', 74, 120, 'arcos', 'clasico', 'nueva', 1, 12000], ['Renata L.', 131, 180, 'negro', 'gala', 'enviada', 3, 22000], ['Itzel G.', 58, 70, 'patio', 'intimo', 'aceptada', 6, 0],
    ['Camila O.', 160, 210, 'arcos', 'gala', 'enviada', 9, 0], ['Aitana B.', 96, 100, 'jardin', 'clasico', 'aceptada', 15, 12000], ['Paola N.', 203, 140, 'patio', 'clasico', 'nueva', 2, 14000],
  ] as const).map(([nombre, dias, invitados, salon, preset, estado, hace, presupuesto], i) => {
    const c = { invitados, salon: salon as SalonId, servicios: LISTA_SERVICIOS.filter((s) => (PRESETS[preset].servicios as readonly string[]).includes(s)) };
    // Las fiestas caen en sábado.
    const f = sumaDias(hoy, dias);
    return { ...c, nombre, fecha: clave(sumaDias(f, 6 - f.getDay())), id: `Q-${208 + i}`, creada: clave(sumaDias(hoy, -hace)), total: total(c), estado, ...(presupuesto > 0 && { presupuesto }) };
  }).toSorted((a, b) => b.creada.localeCompare(a.creada));

export interface Semana {
  lunes: string;
  total: number;
  pedidos: number;
}
export const ventasPorSemana = (pedidos: Pedido[], hoy: Date): Semana[] => {
  const inicio = sumaDias(lunesDe(hoy), -7 * (SEMANAS - 1));
  return Array.from({ length: SEMANAS }, (_, i) => {
    const a = clave(sumaDias(inicio, i * 7)), b = clave(sumaDias(inicio, i * 7 + 7));
    const suyos = pedidos.filter((p) => p.fecha >= a && p.fecha < b);
    return { lunes: a, total: suyos.reduce((s, p) => s + p.total, 0), pedidos: suyos.length };
  });
};
/** Ventas de los últimos treinta días y de los treinta anteriores. Así el dato no cae a cero cada día uno. */
export const ventasRecientes = (pedidos: Pedido[], hoy: Date): { ahora: number; antes: number } => {
  const suma = (desde: number, hasta: number) => {
    const a = clave(sumaDias(hoy, desde)), b = clave(sumaDias(hoy, hasta));
    return pedidos.filter((p) => p.fecha >= a && p.fecha <= b).reduce((s, p) => s + p.total, 0);
  };
  return { ahora: suma(-29, 0), antes: suma(-59, -30) };
};
export const masVistos = (): { slug: string; visitas: number }[] =>
  VESTIDOS.map((v) => ({ slug: v.slug, visitas: 120 + Math.round(azar(`vis${v.slug}`) * 520) })).toSorted((a, b) => b.visitas - a.visitas).slice(0, 5);

/** Escala de marcas redondas para el eje. */
export const marcas = (max: number, n = 4): number[] => {
  const crudo = Math.max(max, 1) / n;
  const base = 10 ** Math.floor(Math.log10(crudo));
  const paso = [1, 2, 2.5, 5, 10].map((m) => m * base).find((m) => m >= crudo)!;
  return Array.from({ length: Math.ceil(max / paso) + 1 }, (_, i) => i * paso);
};
