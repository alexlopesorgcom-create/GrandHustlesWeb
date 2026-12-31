import { Pagina } from '@/components/base/Pagina';
import { Pedidos } from '@/components/panel/Pedidos';
import e from '@/components/panel/panel.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { panel } = diccionario(lang);
  return metadatos(lang, 'panel', `${panel.secciones.pedidos}. ${panel.titulo}`, undefined, '/pedidos');
}

export default function PaginaPedidos() {
  return <Pagina clase={e.contenido}><Pedidos /></Pagina>;
}
