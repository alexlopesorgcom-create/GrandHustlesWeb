import { Pagina } from '@/components/base/Pagina';
import e from '@/components/compra/compra.module.css';
import { Favoritos } from '@/components/favoritos/Favoritos';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { favoritos } = diccionario(lang);
  return metadatos(lang, 'favoritos', favoritos.titulo, favoritos.intro);
}

export default function PaginaFavoritos() {
  return <Pagina clase={e.pagina}><Favoritos /></Pagina>;
}
