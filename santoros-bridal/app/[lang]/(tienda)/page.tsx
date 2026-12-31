import { Pagina } from '@/components/base/Pagina';
import { DeCerca } from '@/components/inicio/DeCerca';
import { LaVuelta } from '@/components/inicio/LaVuelta';
import { Noche } from '@/components/inicio/Noche';
import { Perchero } from '@/components/inicio/Perchero';
import { PruebaColor } from '@/components/inicio/PruebaColor';
import { Visita } from '@/components/inicio/Visita';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, type ConIdioma } from '@/lib/pagina';

export default async function Inicio({ params }: ConIdioma) {
  const lang = await idiomaDe(params);
  const t = diccionario(lang);
  return (
    <Pagina>
      <LaVuelta />
      <Perchero />
      <DeCerca t={t} lang={lang} />
      <PruebaColor />
      <Noche t={t} lang={lang} />
      <Visita />
    </Pagina>
  );
}
