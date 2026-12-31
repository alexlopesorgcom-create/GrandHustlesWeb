'use client';

import { useLinkStatus } from 'next/link';

/** Dentro de un enlace, señala que su página viene en camino. El estilo cose bajo la palabra la misma ola que marca dónde estás. */
export function Espera() {
  const { pending } = useLinkStatus();
  return pending ? <span hidden data-espera="" /> : null;
}
