import type { ReactNode } from 'react';
import { BolsaPanel } from '@/components/compra/BolsaPanel';
import { Cabecera } from '@/components/marco/Cabecera';
import { Pie } from '@/components/marco/Pie';
import { diccionario } from '@/lib/diccionarios';
import { idiomaDe, type ConIdioma } from '@/lib/pagina';

export default async function Tienda({ children, params }: ConIdioma & { children: ReactNode }) {
  const lang = await idiomaDe(params);
  return (
    <>
      <Cabecera />
      {children}
      <Pie t={diccionario(lang)} lang={lang} />
      <BolsaPanel />
    </>
  );
}
