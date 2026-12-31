'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { Color } from './colores';
import { existenciaInicial, type Talla } from './catalogo';
import type { Cotizacion } from './paquetes';

/**
 * Estado de la demo. Vive solo en localStorage de este navegador:
 * no hay servidor, cuenta ni base de datos detrás.
 */
export interface Articulo {
  id: string;
  tipo: 'vestido' | 'diseno';
  slug?: string;
  color: Color;
  talla: Talla;
  cantidad: number;
  precio: number;
  /** Consulta del atelier, si es un diseño propio. */
  diseno?: string;
  /** Imagen pequeña del diseño, generada en el navegador (data:). */
  miniatura?: string;
}
export type EstadoCita = 'pendiente' | 'confirmada' | 'realizada' | 'cancelada';
export interface Cita {
  id: string;
  fecha: string;
  hora: string;
  motivo: 'prueba' | 'medidas' | 'evento';
  nombre: string;
  /** Solo las cuatro últimas cifras: la demo no guarda el teléfono completo. */
  telefono?: string;
  notas?: string;
  vestido?: string;
  estado: EstadoCita;
  propia?: boolean;
}
export type EstadoPedido = 'nuevo' | 'taller' | 'listo' | 'entregado';
export interface Pedido {
  id: string;
  fecha: string;
  nombre: string;
  articulos: Articulo[];
  entrega: 'tienda' | 'domicilio';
  total: number;
  estado: EstadoPedido;
  propio?: boolean;
}
export interface CotizacionGuardada extends Cotizacion {
  id: string;
  creada: string;
  total: number;
  estado: 'nueva' | 'enviada' | 'aceptada';
  propia?: boolean;
}
export interface Demo {
  favoritos: string[];
  disenos: { id: string; consulta: string; miniatura?: string }[];
  bolsa: Articulo[];
  citas: Cita[];
  pedidos: Pedido[];
  cotizaciones: CotizacionGuardada[];
  /** Cambios de existencias hechos en el panel: "slug|talla" -> unidades. */
  existencias: Record<string, number>;
  /** Cambios de estado sobre registros simulados. */
  estados: Record<string, string>;
}

const VACIO: Demo = { favoritos: [], disenos: [], bolsa: [], citas: [], pedidos: [], cotizaciones: [], existencias: {}, estados: {} };
const LLAVE = 'santoros-demo-v1';

let estado: Demo = VACIO;
let cargado = false;
const oyentes = new Set<() => void>();

/** De lo guardado solo se queda con lo que conserva su forma: un dato dañado no rompe la demo. */
const sanear = (guardado: unknown): Demo => {
  const d = (guardado ?? {}) as Record<string, unknown>;
  const sano = ([llave, vacio]: [string, unknown]) => {
    const v = d[llave];
    return [llave, v && typeof v === 'object' && Array.isArray(v) === Array.isArray(vacio) ? v : vacio];
  };
  return Object.fromEntries(Object.entries(VACIO).map(sano)) as Demo;
};
const leer = (): Demo => {
  try {
    const crudo = localStorage.getItem(LLAVE);
    return crudo ? sanear(JSON.parse(crudo)) : VACIO;
  } catch {
    return VACIO;
  }
};
const obtener = (): Demo => {
  if (!cargado) {
    estado = leer();
    cargado = true;
  }
  return estado;
};
const avisar = () => oyentes.forEach((f) => f());

const suscribir = (f: () => void) => {
  oyentes.add(f);
  const otraPestana = (e: StorageEvent) => {
    if (e.key === LLAVE || e.key === null) {
      estado = leer();
      avisar();
    }
  };
  window.addEventListener('storage', otraPestana);
  return () => {
    oyentes.delete(f);
    window.removeEventListener('storage', otraPestana);
  };
};

export const cambiar = (f: (d: Demo) => Demo) => {
  estado = f(obtener());
  try {
    localStorage.setItem(LLAVE, JSON.stringify(estado));
  } catch {
    /* Navegación privada o sin espacio: la demo sigue en memoria. */
  }
  avisar();
};

/** Lee el estado. En el servidor y al hidratar devuelve el estado vacío. */
export function useDemo<T>(selector: (d: Demo) => T): T {
  return selector(useSyncExternalStore(suscribir, obtener, () => VACIO));
}
/** Verdadero cuando ya se está en el navegador (para fechas y datos locales). */
export const useMontado = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export const idCorto = (p: string) => `${p}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

/** Guarda o quita un favorito y devuelve cómo deshacerlo: si se había quitado, vuelve al lugar que tenía. */
export function alternarFavorito(slug: string) {
  const lugar = obtener().favoritos.indexOf(slug);
  const pon = (en: number) => cambiar((d) => {
    const otros = d.favoritos.filter((s) => s !== slug);
    return { ...d, favoritos: en < 0 ? otros : [...otros.slice(0, en), slug, ...otros.slice(en)] };
  });
  pon(lugar < 0 ? Infinity : -1);
  return () => pon(lugar);
}

export const agregar = (a: Omit<Articulo, 'id' | 'cantidad'>) =>
  cambiar((d) => {
    const igual = d.bolsa.find((x) => x.slug === a.slug && x.color === a.color && x.talla === a.talla && x.diseno === a.diseno);
    return {
      ...d,
      bolsa: igual
        ? d.bolsa.map((x) => (x === igual ? { ...x, cantidad: x.cantidad + 1 } : x))
        : [...d.bolsa, { ...a, id: idCorto('A'), cantidad: 1 }],
    };
  });
export const ponerCantidad = (id: string, n: number) =>
  cambiar((d) => ({ ...d, bolsa: n <= 0 ? d.bolsa.filter((x) => x.id !== id) : d.bolsa.map((x) => (x.id === id ? { ...x, cantidad: Math.min(n, 5) } : x)) }));

export const existencia = (d: Demo, slug: string, t: Talla) => d.existencias[`${slug}|${t}`] ?? existenciaInicial(slug, t);
export const useExistencia = () => {
  const m = useDemo((d) => d.existencias);
  return useCallback((slug: string, t: Talla) => m[`${slug}|${t}`] ?? existenciaInicial(slug, t), [m]);
};
export const totalBolsa = (b: Articulo[]) => b.reduce((s, a) => s + a.precio * a.cantidad, 0);
export const reiniciar = () => cambiar(() => VACIO);
