import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pagina } from '@/components/base/Pagina';
import { Ficha } from '@/components/ficha/Ficha';
import e from '@/components/ficha/ficha.module.css';
import { Recorrido } from '@/components/ficha/Recorrido';
import { Vecinos } from '@/components/ficha/Vecinos';
import { VESTIDOS, vestido } from '@/lib/catalogo';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos } from '@/lib/pagina';
import { ruta } from '@/lib/rutas';

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}
export const dynamicParams = false;
export const generateStaticParams = () => VESTIDOS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const lang = await idiomaDe(params);
  const v = vestido((await params).slug);
  if (!v) return {};
  return metadatos(lang, 'vestidos', v.nombre, v.linea[lang], `/${v.slug}`);
}

export default async function PaginaVestido({ params }: Props) {
  const lang = await idiomaDe(params);
  const v = vestido((await params).slug);
  if (!v) notFound();
  const t = diccionario(lang);
  return (
    <Pagina clase={e.pagina}>
      <p className={e.migas}><Link href={ruta(lang, 'vestidos')} className="hilo">{t.catalogo.titulo}</Link></p>
      <Ficha v={v} />
      <Recorrido v={v} />
      <Vecinos slug={v.slug} t={t} lang={lang} />
    </Pagina>
  );
}
