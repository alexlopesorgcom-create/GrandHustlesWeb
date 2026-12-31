import { Pagina } from '@/components/base/Pagina';
import { Citas } from '@/components/panel/Citas';
import e from '@/components/panel/panel.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { panel } = diccionario(lang);
  return metadatos(lang, 'panel', `${panel.secciones.citas}. ${panel.titulo}`, undefined, '/citas');
}

export default function PaginaCitas() {
  return <Pagina clase={e.contenido}><Citas /></Pagina>;
}
