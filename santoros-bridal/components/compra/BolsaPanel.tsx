'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Dialogo } from '@/components/base/Dialogo';
import { useT } from '@/components/base/Textos';
import { totalBolsa, useDemo } from '@/lib/almacen';
import { dinero } from '@/lib/i18n';
import { cerrarBolsa, useInterfaz } from '@/lib/interfaz';
import { ruta } from '@/lib/rutas';
import { LineasBolsa } from './LineasBolsa';
import e from './compra.module.css';

export function BolsaPanel() {
  const { t, lang } = useT();
  const { bolsa: abierta } = useInterfaz();
  const bolsa = useDemo((d) => d.bolsa);
  const camino = usePathname();
  useEffect(() => cerrarBolsa, [camino]);

  return (
    <Dialogo
      abierto={abierta} alCerrar={cerrarBolsa} titulo={t.bolsa.titulo}
      pie={bolsa.length > 0 && (
        <div className={e.pieBolsa}>
          <p className={e.total}><span>{t.bolsa.subtotal}</span><span className="t-l cifra">{dinero(totalBolsa(bolsa))}</span></p>
          <Link href={ruta(lang, 'checkout')} className="etiqueta" onClick={cerrarBolsa}>{t.bolsa.pagar}</Link>
          <p className={e.bajo}><span className="nota">{t.bolsa.nota}</span><Link href={ruta(lang, 'bolsa')} className="hilo" onClick={cerrarBolsa}>{t.ficha.verBolsa}</Link></p>
        </div>
      )}
    >
      {bolsa.length ? <LineasBolsa articulos={bolsa} alNavegar={cerrarBolsa} /> : (
        <div className={e.vacia}>
          <p className="t-l">{t.bolsa.vacia}</p>
          <p className="suave">{t.bolsa.vaciaTexto}</p>
          <div className="acciones">
            <Link href={ruta(lang, 'vestidos')} className="etiqueta" onClick={cerrarBolsa}>{t.home.ver}</Link>
            <Link href={ruta(lang, 'atelier')} className="hilo" onClick={cerrarBolsa}>{t.home.abrir}</Link>
          </div>
        </div>
      )}
    </Dialogo>
  );
}
