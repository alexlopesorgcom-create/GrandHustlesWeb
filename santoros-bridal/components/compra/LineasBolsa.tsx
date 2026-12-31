'use client';

import Link from 'next/link';
import { FotoVestido } from '@/components/base/Foto';
import { Icono } from '@/components/base/Icono';
import { useT } from '@/components/base/Textos';
import { cambiar, ponerCantidad, type Articulo } from '@/lib/almacen';
import { COLORES } from '@/lib/colores';
import { con, dinero } from '@/lib/i18n';
import { avisar } from '@/lib/interfaz';
import { ruta } from '@/lib/rutas';
import { nombreArticulo } from './articulos';
import e from './compra.module.css';

/** Imagen de un artículo: la fotografía del vestido o la miniatura del diseño propio. */
export function Miniatura({ a, sizes = '96px' }: { a: Articulo; sizes?: string }) {
  if (a.slug) return <FotoVestido slug={a.slug} color={a.color} alt="" sizes={sizes} />;
  return a.miniatura ? <img src={a.miniatura} width={240} height={320} alt="" className="foto" /> : <span className={`foto ${e.sinImagen}`} />;
}

export function LineasBolsa({ articulos, fijo }: { articulos: Articulo[]; fijo?: boolean }) {
  const { t, lang } = useT();
  const quitar = (a: Articulo) => {
    const lugar = articulos.indexOf(a);
    cambiar((d) => ({ ...d, bolsa: d.bolsa.filter((x) => x.id !== a.id) }));
    avisar(con(t.bolsa.quitado, { nombre: nombreArticulo(a, t) }), {
      texto: t.comun.deshacer,
      alPulsar: () => cambiar((d) => ({ ...d, bolsa: [...d.bolsa.slice(0, lugar), a, ...d.bolsa.slice(lugar)] })),
    });
  };
  return (
    <ul className={e.lineas}>
      {articulos.map((a) => {
        const nombre = nombreArticulo(a, t);
        const a_ = a.slug ? `${ruta(lang, 'vestidos', `/${a.slug}`)}?color=${a.color}` : `${ruta(lang, 'atelier')}?${a.diseno}`;
        return (
          <li key={a.id} className={e.linea}>
            <Link href={a_} className={e.lineaFoto} tabIndex={-1} aria-hidden="true"><Miniatura a={a} /></Link>
            <div className={e.lineaTexto}>
              <h3 className="t-l"><Link href={a_}>{nombre}</Link></h3>
              <p className="nota">{COLORES[a.color][lang]}, {con(t.bolsa.talla, { t: a.talla }).toLowerCase()}</p>
              {fijo ? (a.cantidad > 1 && <p className="nota">{t.bolsa.cantidad}: {a.cantidad}</p>) : (
                <div className={e.cantidad}>
                  <button type="button" onClick={() => (a.cantidad > 1 ? ponerCantidad(a.id, a.cantidad - 1) : quitar(a))} aria-label={`${t.bolsa.menos}: ${nombre}`}><Icono de="menos" tam={16} /></button>
                  <span className="cifra" aria-label={`${t.bolsa.cantidad}: ${a.cantidad}`}>{a.cantidad}</span>
                  <button type="button" onClick={() => ponerCantidad(a.id, a.cantidad + 1)} disabled={a.cantidad >= 5} aria-label={`${t.bolsa.mas}: ${nombre}`}><Icono de="mas" tam={16} /></button>
                  <button type="button" className={e.quitar} onClick={() => quitar(a)} aria-label={`${t.bolsa.quitar}: ${nombre}`}>{t.bolsa.quitar}</button>
                </div>
              )}
            </div>
            <p className={`cifra ${e.importe}`}>{dinero(a.precio * a.cantidad)}</p>
          </li>
        );
      })}
    </ul>
  );
}
