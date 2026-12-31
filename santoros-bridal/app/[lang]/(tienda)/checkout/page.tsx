import { Pagina } from '@/components/base/Pagina';
import { Checkout } from '@/components/compra/Checkout';
import e from '@/components/compra/compra.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { checkout } = diccionario(lang);
  return metadatos(lang, 'checkout', checkout.titulo, checkout.aviso);
}

export default function PaginaCheckout() {
  return <Pagina clase={e.pagina}><Checkout /></Pagina>;
}
