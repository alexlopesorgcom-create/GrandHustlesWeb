'use client';

import { useSyncExternalStore } from 'react';

/** Estado efímero de la interfaz: bolsa lateral y avisos. */
export interface Aviso {
  id: number;
  texto: string;
  accion?: { texto: string; href?: string; alPulsar?: () => void };
  /** Solo para lectores de pantalla: en la página el cambio ya se ve. */
  soloVoz?: boolean;
}
interface Interfaz {
  bolsa: boolean;
  aviso: Aviso | null;
}

let estado: Interfaz = { bolsa: false, aviso: null };
const INICIAL = estado;
const oyentes = new Set<() => void>();
const poner = (p: Partial<Interfaz>) => {
  estado = { ...estado, ...p };
  oyentes.forEach((f) => f());
};
const suscribir = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};

export const useInterfaz = () => useSyncExternalStore(suscribir, () => estado, () => INICIAL);
export const abrirBolsa = () => poner({ bolsa: true, aviso: null });
export const cerrarBolsa = () => poner({ bolsa: false });

let n = 0;
export const avisar = (texto: string, accion?: Aviso['accion']) => poner({ aviso: { id: ++n, texto, accion } });
export const anunciar = (texto: string) => poner({ aviso: { id: ++n, texto, soloVoz: true } });
export const quitarAviso = (id: number) => {
  if (estado.aviso?.id === id) poner({ aviso: null });
};
