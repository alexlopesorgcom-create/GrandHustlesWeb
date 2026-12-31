import { Pagina } from '@/components/base/Pagina';
import e from '@/components/compra/compra.module.css';
import { PaginaBolsa } from '@/components/compra/PaginaBolsa';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { bolsa } = diccionario(lang);
  return metadatos(lang, 'bolsa', bolsa.titulo, bolsa.nota);
}

export default function Bolsa() {
  return <Pagina clase={e.pagina}><PaginaBolsa /></Pagina>;
}
