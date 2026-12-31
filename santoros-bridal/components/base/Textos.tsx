'use client';

import { createContext, use, type ReactNode } from 'react';
import type { Diccionario } from '@/content/es';
import type { Idioma } from '@/lib/i18n';

interface Valor {
  lang: Idioma;
  t: Diccionario;
}
const Contexto = createContext<Valor | null>(null);

/** El servidor entrega un solo diccionario; los componentes de cliente lo leen de aquí. */
export function Textos({ lang, t, children }: Valor & { children: ReactNode }) {
  return <Contexto value={{ lang, t }}>{children}</Contexto>;
}
export function useT(): Valor {
  const v = use(Contexto);
  if (!v) throw new Error('useT necesita <Textos>');
  return v;
}
