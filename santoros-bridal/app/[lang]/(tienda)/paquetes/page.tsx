import { Pagina } from '@/components/base/Pagina';
import { Cotizador } from '@/components/paquetes/Cotizador';
import e from '@/components/paquetes/paquetes.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { nav, paquetes } = diccionario(lang);
  return metadatos(lang, 'paquetes', nav.paquetes, paquetes.intro);
}

export default function Paquetes() {
  return <Pagina tono="noche" clase={e.pagina}><Cotizador /></Pagina>;
}
