import { Pagina } from '@/components/base/Pagina';
import { Cotizaciones } from '@/components/panel/Cotizaciones';
import e from '@/components/panel/panel.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { panel } = diccionario(lang);
  return metadatos(lang, 'panel', `${panel.secciones.cotizaciones}. ${panel.titulo}`, undefined, '/cotizaciones');
}

export default function PaginaCotizaciones() {
  return <Pagina clase={e.contenido}><Cotizaciones /></Pagina>;
}
