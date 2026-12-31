'use client';

import { useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from 'react';
import { useT } from '@/components/base/Textos';
import { aConsulta, capas, describe, type Diseno, type Lado } from '@/lib/atelier';
import { con } from '@/lib/i18n';
import { componer, precargar, type Receta } from './composicion';
import e from './lienzo.module.css';

export interface LienzoApi {
  /** Imagen del diseño tal como se ve, para descargar o para la bolsa. */
  foto: (ancho: number, tipo: 'image/jpeg' | 'image/webp', calidad: number) => Promise<Blob | null>;
}

const receta = (d: Diseno, lado: Lado): Receta => ({ lado, falda: d.falda, capas: capas(d, lado) });

/** Dos lienzos superpuestos: cada cambio se dibuja en el de atrás y aparece encima. */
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
        const otro = lienzos.current[frente.current];
        c.style.zIndex = '2';
        c.style.visibility = 'visible';
        if (otro) otro.style.zIndex = '1';
        const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
        c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: quieto ? 1 : 480, easing: 'ease-in-out' });
        frente.current = atras;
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
    <div ref={caja} className={`${e.lienzo} ${clase ?? ''}`} data-estado={estado} style={{ '--fondo': `url(/img/atelier/${lado}-sombra-${diseno.falda}.webp)` } as CSSProperties}>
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
