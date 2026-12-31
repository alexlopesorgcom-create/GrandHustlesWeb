import { Pagina } from '@/components/base/Pagina';
import { Resumen } from '@/components/panel/Resumen';
import e from '@/components/panel/panel.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { panel } = diccionario(lang);
  return metadatos(lang, 'panel', panel.titulo);
}

export default function PaginaResumen() {
  return <Pagina clase={e.contenido}><Resumen /></Pagina>;
}
