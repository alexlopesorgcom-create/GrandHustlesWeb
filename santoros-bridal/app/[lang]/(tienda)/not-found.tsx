import dynamic from 'next/dynamic';
import { Pagina } from '@/components/base/Pagina';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, type ConIdioma } from '@/lib/pagina';

// Se carga solo cuando hace falta: así sus estilos no viajan con las demás páginas.
const NoExiste = dynamic(() => import('@/components/noexiste/NoExiste').then((m) => m.NoExiste));

export async function generateMetadata({ params }: ConIdioma) {
  return { title: diccionario(await idiomaDe(params)).noexiste.titulo };
}

export default function NoEncontrada() {
  return <Pagina><NoExiste /></Pagina>;
}
