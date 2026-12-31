'use client';

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from 'react';
import { useT } from '@/components/base/Textos';
import { aConsulta, capas, describe, type Diseno, type Lado } from '@/lib/atelier';
import { con } from '@/lib/i18n';
import { componer, precargar, type Receta } from './composicion';
import { pared } from './pared';
import e from './lienzo.module.css';

export interface LienzoApi {
  /** Imagen del diseño tal como se ve, para descargar o para la bolsa. */
  foto: (ancho: number, tipo: 'image/jpeg' | 'image/webp', calidad: number) => Promise<Blob | null>;
}

const receta = (d: Diseno, lado: Lado): Receta => ({ lado, falda: d.falda, capas: capas(d, lado) });

/** Dos lienzos superpuestos: cada cambio se dibuja en el de atrás, aparece encima y el anterior se retira. */
export function LienzoVestido({ diseno, lado, ref, clase }: { diseno: Diseno; lado: Lado; ref?: Ref<LienzoApi>; clase?: string }) {
  const { lang, t } = useT();
  const caja = useRef<HTMLDivElement>(null);
  const lienzos = useRef<(HTMLCanvasElement | null)[]>([null, null]);
  const frente = useRef(0);
  const turno = useRef(0);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'error'>('cargando');
  const [intento, setIntento] = useState(0);
  const [cerca, setCerca] = useState(false);
  const consulta = aConsulta(diseno);
  const [izq, der] = pared(lado, diseno.falda);

  // En la portada queda varias pantallas abajo: no se descarga ni se dibuja hasta acercarse.
  useEffect(() => {
    const io = new IntersectionObserver((x) => x.some((y) => y.isIntersecting) && setCerca(true), { rootMargin: '100% 0px' });
    io.observe(caja.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!cerca) return;
    const mio = ++turno.current;
    const vigente = () => mio === turno.current;
    const atras = 1 - frente.current;
    const c = lienzos.current[atras];
    if (!c) return;
    const lento = setTimeout(() => vigente() && setEstado('cargando'), 350);
    const r = receta(diseno, lado);
    componer(c, r, vigente)
      .then((hecho) => {
        if (!hecho) return;
        const previo = frente.current;
        const otro = lienzos.current[previo];
        const dura = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 480;
        for (const a of c.getAnimations()) a.cancel();
        c.style.zIndex = '2';
        c.style.visibility = 'visible';
        c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dura, easing: 'ease-in-out' });
        frente.current = atras;
        if (otro) {
          // Con toques seguidos, el que queda debajo termina de aparecer: el vestido nunca se transparenta.
          for (const a of otro.getAnimations()) a.finish();
          otro.style.zIndex = '1';
          // Los bordes del lienzo se funden con la pared: por ahí asomaría el vestido anterior si no se retirase.
          otro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dura / 2, delay: dura * 0.7, easing: 'ease-in-out', fill: 'forwards' })
            .finished.then(() => { if (frente.current !== previo) otro.style.visibility = 'hidden'; }, () => {});
        }
        setEstado('listo');
        // El otro lado queda listo para el giro.
        precargar(receta(diseno, lado === 'f' ? 'b' : 'f'));
      })
      .catch(() => vigente() && setEstado('error'))
      .finally(() => clearTimeout(lento));
    return () => clearTimeout(lento);
    // `consulta` resume el diseño completo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cerca, consulta, lado, intento]);

  useImperativeHandle(ref, () => ({
    foto: (ancho, tipo, calidad) => {
      const de = lienzos.current[frente.current]!;
      const c = document.createElement('canvas');
      c.width = ancho;
      c.height = Math.round((ancho * de.height) / de.width);
      const cx = c.getContext('2d')!;
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(de, 0, 0, c.width, c.height);
      return new Promise((bien) => c.toBlob(bien, tipo, calidad));
    },
  }));

  return (
    <div ref={caja} className={`${e.lienzo} ${clase ?? ''}`} data-estado={estado} style={{ '--izq': izq, '--der': der } as CSSProperties}>
      <div role="img" aria-label={con(t.atelier.lienzo, { d: describe(diseno, lang) })}>
        {[0, 1].map((i) => <canvas key={i} ref={(c) => { lienzos.current[i] = c; }} width={900} height={1200} aria-hidden="true" />)}
      </div>
      {estado === 'cargando' && <p className={e.aviso}>{t.atelier.cargando}</p>}
      {estado === 'error' && (
        <p className={e.aviso} role="alert">
          {t.atelier.error} <button type="button" className="hilo" onClick={() => setIntento((n) => n + 1)}>{t.atelier.reintentar}</button>
        </p>
      )}
    </div>
  );
}
