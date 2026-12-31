import { dinero } from '@/lib/i18n';

/** Ningún importe aparece sin decir que es de muestra. */
export function Precio({ n, nota, clase }: { n: number; nota: string; clase?: string }) {
  return (
    <span className={clase} style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 'var(--hueco, .55em)' }}>
      <span className="cifra">{dinero(n)}</span>
      <span className="nota">{nota}</span>
    </span>
  );
}
