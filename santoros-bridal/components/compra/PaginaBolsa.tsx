'use client';

import Link from 'next/link';
import { useT } from '@/components/base/Textos';
import { totalBolsa, useDemo, useMontado } from '@/lib/almacen';
import { dinero } from '@/lib/i18n';
import { ruta } from '@/lib/rutas';
import { LineasBolsa } from './LineasBolsa';
import e from './compra.module.css';

export function PaginaBolsa() {
  const { t, lang } = useT();
  const bolsa = useDemo((d) => d.bolsa);
  const montado = useMontado();
  if (montado && !bolsa.length) {
    return (
      <div className={e.nadie}>
        <h1 className="t-3xl">{t.bolsa.vacia}</h1>
        <p className="t-l suave">{t.bolsa.vaciaTexto}</p>
        <p className="acciones">
          <Link href={ruta(lang, 'vestidos')} className="etiqueta">{t.home.ver}</Link>
          <Link href={ruta(lang, 'atelier')} className="hilo">{t.home.abrir}</Link>
        </p>
      </div>
    );
  }
  return (
    <>
      <h1 className="t-3xl">{t.bolsa.titulo}</h1>
      <div className={e.bolsa} data-montado={montado || undefined}>
        <div className={e.lineasGrandes}><LineasBolsa articulos={bolsa} /></div>
        <aside className={e.resumen} aria-label={t.checkout.resumen}>
          <dl>
            <div className={e.granTotal}><dt>{t.bolsa.subtotal}</dt><dd className="t-xl cifra">{dinero(totalBolsa(bolsa))}</dd></div>
          </dl>
          <Link href={ruta(lang, 'checkout')} className="etiqueta">{t.bolsa.pagar}</Link>
          <p className={e.bajo}><span className="nota">{t.bolsa.nota}</span><Link href={ruta(lang, 'vestidos')} className="hilo">{t.bolsa.seguir}</Link></p>
        </aside>
      </div>
    </>
  );
}
