import dynamic from 'next/dynamic';
import { Pagina } from '@/components/base/Pagina';

// Se carga solo cuando hace falta: así sus estilos no viajan con las demás páginas.
const NoExiste = dynamic(() => import('@/components/noexiste/NoExiste').then((m) => m.NoExiste));

export default function NoEncontrada() {
  return <Pagina><NoExiste /></Pagina>;
}
