'use client';

import { Icono } from '@/components/base/Icono';
import { useT } from '@/components/base/Textos';
import { alternarFavorito, useDemo } from '@/lib/almacen';
import { avisar } from '@/lib/interfaz';
import e from './tarjeta.module.css';

export function Favorito({ slug, nombre, conTexto }: { slug: string; nombre: string; conTexto?: boolean }) {
  const { t } = useT();
  const on = useDemo((d) => d.favoritos.includes(slug));
  return (
    <button
      type="button" className={conTexto ? e.favTexto : e.fav} aria-pressed={on} aria-label={`${on ? t.comun.quitar : t.comun.guardar}: ${nombre}`}
      onClick={() => {
        alternarFavorito(slug);
        avisar(`${nombre}. ${on ? t.comun.quitado : t.comun.guardado}`, on ? { texto: t.comun.deshacer, alPulsar: () => alternarFavorito(slug) } : undefined);
      }}
    >
      <Icono de="corazon" tam={24} lleno={on} />
      {conTexto && <span>{on ? t.comun.guardado : t.comun.guardar}</span>}
    </button>
  );
}
