'use client';

import { useT } from '@/components/base/Textos';
import { Hebra } from '@/components/base/Virgulilla';
import { Marca } from '@/components/marco/Marca';
import { reiniciar } from '@/lib/almacen';
import { ruta } from '@/lib/rutas';

/** Red de seguridad: si algo falla, la franja sigue a la vista y siempre hay cómo continuar. */
export default function Fallo({ retry }: { error: unknown; retry: () => void }) {
  const { t, lang } = useT();
  return (
    <main id="contenido" tabIndex={-1} data-tono="dia" className="fallo">
      <svg viewBox="0 0 400 470" preserveAspectRatio="xMaxYMin meet" aria-hidden="true">
        <Hebra d="M372 0C376 66 402 104 380 176 354 262 214 268 214 190c0-62 104-60 122 16 24 104-76 146-168 146-78 0-124 34-108 106" grosor={2.6} />
      </svg>
      <a href={ruta(lang, 'inicio')} aria-label={t.nav.inicio}><Marca /></a>
      <div>
        <h1 className="t-3xl">{t.fallo.titulo}</h1>
        <p className="t-l suave">{t.fallo.texto}</p>
        <p className="acciones">
          <button type="button" className="etiqueta" onClick={() => retry()}>{t.fallo.otra}</button>
          <button type="button" className="hilo" onClick={() => { reiniciar(); retry(); }}>{t.panel.reiniciar}</button>
        </p>
      </div>
    </main>
  );
}
