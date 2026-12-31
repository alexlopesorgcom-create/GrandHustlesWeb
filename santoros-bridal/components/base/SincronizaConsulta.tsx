'use client';

import { useSearchParams } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { avisarConsulta } from '@/lib/consulta';

/** Va dentro de <Suspense>: así solo esto depende de la dirección y el resto se genera estático. */
export function SincronizaConsulta() {
  const q = useSearchParams();
  useLayoutEffect(avisarConsulta, [q]);
  return null;
}
