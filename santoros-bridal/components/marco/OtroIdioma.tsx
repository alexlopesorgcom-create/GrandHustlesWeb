'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { Espera } from '@/components/base/Espera';
import { useT } from '@/components/base/Textos';
import { useConsulta } from '@/lib/consulta';
import { cambiaIdioma } from '@/lib/rutas';
import { apuntaLectura, retomaLectura } from '@/lib/traduccion';

/** Lleva a la misma página en el otro idioma, en el mismo punto y con lo que ya se había elegido. */
export function OtroIdioma({ clase = '' }: { clase?: string }) {
  const { t, lang } = useT();
  const camino = usePathname();
  const consulta = useConsulta();
  const otro = lang === 'es' ? 'en' : 'es';
  useLayoutEffect(retomaLectura, []);
  return (
    <Link
      href={`${cambiaIdioma(camino, otro)}${consulta ? `?${consulta}` : ''}`} hrefLang={otro} lang={otro} className={`hilo ${clase}`}
      scroll={false} prefetch={false} transitionTypes={['idioma']} onNavigate={apuntaLectura}
    >
      {t.nav.otro}<Espera />
    </Link>
  );
}
