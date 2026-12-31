'use client';

import { useMemo, useState } from 'react';
import { cambiar, useDemo, useMontado, type Cita, type CotizacionGuardada, type Pedido } from '@/lib/almacen';
import { citasSimuladas, cotizacionesSimuladas, pedidosSimulados } from '@/lib/semillas';

/** La fecha de hoy, solo en el navegador: en el servidor todavía no se sabe cuál es para quien mira. */
export function useHoy(): Date | null {
  const montado = useMontado();
  const [hoy] = useState(() => new Date());
  return montado ? hoy : null;
}

/** Registros simulados con los cambios hechos aquí, más los que se crearon en la tienda de demostración. */
const juntar = <T extends { id: string; estado: string }>(propios: T[], simulados: T[], estados: Record<string, string>): T[] => [
  ...propios,
  ...simulados.map((x) => (estados[x.id] ? { ...x, estado: estados[x.id]! as T['estado'] } : x)),
];
export function usePedidos(hoy: Date): Pedido[] {
  const propios = useDemo((d) => d.pedidos), estados = useDemo((d) => d.estados);
  return useMemo(() => juntar(propios, pedidosSimulados(hoy), estados), [propios, estados, hoy]);
}
export function useCitas(hoy: Date): Cita[] {
  const propios = useDemo((d) => d.citas), estados = useDemo((d) => d.estados);
  return useMemo(() => juntar(propios, citasSimuladas(hoy), estados).toSorted((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`)), [propios, estados, hoy]);
}
export function useCotizaciones(hoy: Date): CotizacionGuardada[] {
  const propios = useDemo((d) => d.cotizaciones), estados = useDemo((d) => d.estados);
  return useMemo(() => juntar(propios, cotizacionesSimuladas(hoy), estados), [propios, estados, hoy]);
}
export const ponerEstado = (tipo: 'pedidos' | 'citas' | 'cotizaciones', id: string, estado: string) =>
  cambiar((d) => {
    const propios = d[tipo] as { id: string; estado: string }[];
    if (propios.some((x) => x.id === id)) return { ...d, [tipo]: propios.map((x) => (x.id === id ? { ...x, estado } : x)) };
    return { ...d, estados: { ...d.estados, [id]: estado } };
  });
