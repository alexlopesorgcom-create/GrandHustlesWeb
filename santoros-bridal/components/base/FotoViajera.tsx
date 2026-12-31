'use client';

import { useLayoutEffect, ViewTransition, type ReactNode, type ViewTransitionInstance } from 'react';

/** Proporción de todas las fotografías de vestido. */
const FOTO = 3 / 4;
/** A qué altura se encuadra cada vestido: en la página que se va y en la que llega. */
const encuadres = new Map<string, { antes: number; ahora: number }>();

/** Trozo de la fotografía que enseña una caja con `object-fit: cover`, en fracciones de la foto. */
function trozo(proporcion: number, y: number) {
  const ancho = Math.min(1, proporcion / FOTO);
  const alto = Math.min(1, FOTO / proporcion);
  return { x: (1 - ancho) / 2, y: (1 - alto) * y, ancho, alto };
}
type Trozo = ReturnType<typeof trozo>;

/** Lugar que ocupa un trozo dentro de la caja que enseña otro. */
const dentro = (a: Trozo, b: Trozo): Keyframe => ({
  objectFit: 'fill',
  transform: `translate(${((a.x - b.x) / b.ancho) * 100}%, ${((a.y - b.y) / b.alto) * 100}%) scale(${a.ancho / b.ancho}, ${a.alto / b.alto})`,
});

/**
 * Tarjeta y ficha recortan la misma fotografía de manera distinta. Mientras la caja viaja, las dos copias
 * se mueven para que cada puntada caiga sobre sí misma: se ve un solo vestido, no dos encimados.
 * Las tarjetas que se quedan atrás no viajan (no tienen a dónde) y pasan por debajo.
 */
function casar(foto: ViewTransitionInstance, slug: string) {
  const viaje = foto.group.getAnimations().find((a) => a.effect instanceof KeyframeEffect && a.effect.getKeyframes().some((k) => k.width));
  if (!viaje) return;
  const { delay, duration } = viaje.effect!.getComputedTiming();
  foto.group.animate({ zIndex: [2, 2] }, { delay, duration, fill: 'both' } as KeyframeAnimationOptions);
  const y = encuadres.get(slug);
  if (!y) return;
  const cuadros = (viaje.effect as KeyframeEffect).getKeyframes();
  const [a, b] = [cuadros[0]!, cuadros.at(-1)!].map((k) => parseFloat(String(k.width)) / parseFloat(String(k.height)));
  if (!a || !b) return;
  const antes = trozo(a, y.antes);
  const ahora = trozo(b, y.ahora);
  const ritmo = { delay, duration, easing: cuadros[0]!.easing, fill: 'both' } as KeyframeAnimationOptions;
  foto.old.animate([dentro(antes, antes), dentro(antes, ahora)], ritmo);
  foto.new.animate([dentro(ahora, antes), dentro(ahora, ahora)], ritmo);
}

/** La fotografía de un vestido, que viaja de una página a otra. `y` es la altura de su `object-position` (0 arriba, 1 abajo). */
export function FotoViajera({ slug, y = .5, children }: { slug: string; y?: number; children: ReactNode }) {
  useLayoutEffect(() => {
    encuadres.set(slug, { antes: encuadres.get(slug)?.ahora ?? y, ahora: y });
  }, [slug, y]);
  return (
    // Al cambiar de idioma nadie viaja: la foto se queda en su página.
    <ViewTransition name={`vestido-${slug}`} share={{ idioma: 'none', default: 'vestido' }} default="none" onShare={(foto) => casar(foto, slug)}>{children}</ViewTransition>
  );
}
