import { Atelier } from '@/components/atelier/Atelier';
import { Pagina } from '@/components/base/Pagina';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { atelier, home } = diccionario(lang);
  return metadatos(lang, 'atelier', atelier.titulo, home.pruebaTexto);
}

export default function PaginaAtelier() {
  return <Pagina sinEncaje><Atelier /></Pagina>;
}
