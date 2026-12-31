import { Pagina } from '@/components/base/Pagina';
import e from '@/components/citas/citas.module.css';
import { ReservaCita } from '@/components/citas/ReservaCita';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { citas } = diccionario(lang);
  return metadatos(lang, 'citas', citas.titulo, citas.intro);
}

export default function Citas() {
  return <Pagina clase={e.pagina}><ReservaCita /></Pagina>;
}
