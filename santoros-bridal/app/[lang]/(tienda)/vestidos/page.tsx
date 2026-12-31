import { Pagina } from '@/components/base/Pagina';
import { Catalogo } from '@/components/catalogo/Catalogo';
import e from '@/components/catalogo/catalogo.module.css';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, metadatos, type ConIdioma } from '@/lib/pagina';

export async function generateMetadata({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const { catalogo } = diccionario(lang);
  return metadatos(lang, 'vestidos', catalogo.titulo, catalogo.intro);
}

export default async function Vestidos({ params }: ConIdioma) {
  const t = diccionario(await idiomaDe(params));
  return (
    <Pagina clase={e.pagina}>
      <header className={e.cabeza}>
        <h1 className="t-3xl">{t.catalogo.titulo}</h1>
        <p className="t-l suave">{t.catalogo.intro}</p>
      </header>
      <Catalogo />
    </Pagina>
  );
}
