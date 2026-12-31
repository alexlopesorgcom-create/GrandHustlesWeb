import { Pagina } from '@/components/base/Pagina';
import { Inventario } from '@/components/panel/Inventario';
import e from '@/components/panel/panel.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { panel } = diccionario(lang);
  return metadatos(lang, 'panel', `${panel.secciones.inventario}. ${panel.titulo}`, undefined, '/inventario');
}

export default function PaginaInventario() {
  return <Pagina clase={e.contenido}><Inventario /></Pagina>;
}
