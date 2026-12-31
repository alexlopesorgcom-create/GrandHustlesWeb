'use client';

import Link from 'next/link';
import { useDeferredValue, ViewTransition } from 'react';
import { Precio } from '@/components/base/Precio';
import { useT } from '@/components/base/Textos';
import cuadricula from '@/components/catalogo/catalogo.module.css';
import { Tarjeta } from '@/components/catalogo/Tarjeta';
import { cambiar, useDemo, useMontado } from '@/lib/almacen';
import { deConsulta, describe, precioDiseno } from '@/lib/atelier';
import { vestido } from '@/lib/catalogo';
import { disposicion, tamanos } from '@/lib/filtros';
import { avisar } from '@/lib/interfaz';
import { ruta } from '@/lib/rutas';
import e from './favoritos.module.css';

export function Favoritos() {
  const { t, lang } = useT();
  const f = t.favoritos;
  const montado = useMontado();
  const favoritos = useDemo((d) => d.favoritos);
  const guardados = useDemo((d) => d.disenos);
  // Lo que se ve va un paso por detrás de lo guardado: así, al quitar algo, lo demás se reacomoda a la vista.
  const lista = useDeferredValue(favoritos).map(vestido).filter((v) => v !== undefined);
  const disenos = useDeferredValue(guardados);
  const huecos = disposicion(lista.length);

  if (montado && !favoritos.length && !guardados.length && !lista.length && !disenos.length) {
    return (
      <div className={e.vacio}>
        <h1 className="t-3xl">{f.vacio}</h1>
        <p className="t-l suave">{f.vacioTexto}</p>
        <p className="acciones">
          <Link href={ruta(lang, 'vestidos')} className="etiqueta">{t.home.ver}</Link>
          <Link href={ruta(lang, 'atelier')} className="hilo">{t.home.abrir}</Link>
        </p>
      </div>
    );
  }
  const borrar = (id: string) => {
    const antes = guardados;
    cambiar((d) => ({ ...d, disenos: d.disenos.filter((x) => x.id !== id) }));
    avisar(f.borrado, { texto: t.comun.deshacer, alPulsar: () => cambiar((d) => ({ ...d, disenos: antes })) });
  };

  return (
    <div className={e.todo} data-montado={montado || undefined}>
      <header className={cuadricula.cabeza}>
        <h1 className="t-3xl">{f.titulo}</h1>
        <div>
          <p className="t-l suave">{f.intro}</p>
          {lista.length > 0 && <Link href={`${ruta(lang, 'citas')}?motivo=prueba&vestido=${lista[0]!.slug}`} className="hilo">{f.cita}</Link>}
        </div>
      </header>
      {lista.length > 0 && (
        <>
          <p className={`nota ${e.aviso}`}>{t.comun.ilustrativas}</p>
          <ul className={cuadricula.rejilla}>
            {lista.map((v, i) => {
              const h = huecos[i]!;
              return (
                <ViewTransition key={v.slug} default="none" update="reacomoda" enter="aparece" exit="desaparece">
                  <li data-col={h.col} data-grande={h.grande} data-ancho={h.ancho || undefined} style={{ '--fila': h.fila } as React.CSSProperties}>
                    <Tarjeta v={v} sizes={tamanos(h)} />
                  </li>
                </ViewTransition>
              );
            })}
          </ul>
        </>
      )}
      {disenos.length > 0 && (
        <section className={e.disenos} aria-labelledby="disenos">
          <h2 id="disenos" className="t-2xl">{f.disenos}</h2>
          <ul>
            {disenos.map((x) => {
              const d = deConsulta(x.consulta);
              const href = `${ruta(lang, 'atelier')}?${x.consulta}`;
              return (
                <ViewTransition key={x.id} default="none" update="reacomoda" enter="aparece" exit="desaparece">
                  <li>
                    <Link href={href} tabIndex={-1} aria-hidden="true" className={e.disenoFoto}>
                      {x.miniatura ? <img src={x.miniatura} width={240} height={320} alt="" className="foto" /> : <span className="foto" />}
                    </Link>
                    <p>{describe(d, lang)}</p>
                    <Precio n={precioDiseno(d)} nota={t.atelier.estimado} clase={e.precio} />
                    <p className={e.enlaces}>
                      <Link href={href} className="hilo">{f.abrir}</Link>
                      <button type="button" className="hilo" onClick={() => borrar(x.id)}>{f.borrar}</button>
                    </p>
                  </li>
                </ViewTransition>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
