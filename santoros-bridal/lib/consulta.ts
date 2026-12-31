'use client';

import { useSyncExternalStore } from 'react';

/**
 * La parte ?… de la dirección como estado. En el servidor está vacía, así las
 * páginas siguen siendo estáticas y al hidratar no hay diferencias.
 * <SincronizaConsulta> avisa cuando la dirección cambia por navegación.
 */
const oyentes = new Set<() => void>();
const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};
export const avisarConsulta = () => oyentes.forEach((f) => f());

export const useConsulta = (): string => useSyncExternalStore(suscribir, () => window.location.search.slice(1), () => '');

export const ponerConsulta = (q: string) => {
  if (q === window.location.search.slice(1)) return;
  window.history.replaceState(null, '', `${window.location.pathname}${q ? `?${q}` : ''}${window.location.hash}`);
  avisarConsulta();
};
