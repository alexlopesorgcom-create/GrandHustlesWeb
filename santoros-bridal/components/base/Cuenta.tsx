import { dinero } from '@/lib/i18n';
import e from './cuenta.module.css';

/** Importe cuyas cifras ruedan hasta el nuevo valor. */
export function Cuenta({ n }: { n: number }) {
  const texto = dinero(n);
  const signos = [...texto];
  return (
    <span className={e.cuenta}>
      <span className="oculto-visual">{texto}</span>
      <span aria-hidden="true" className={e.signos}>
        {signos.map((s, i) => {
          // La clave se cuenta desde la derecha: las unidades siguen siendo unidades.
          const k = signos.length - i;
          return /\d/.test(s) ? (
            <span key={k} className={e.cifra}><span style={{ '--d': s } as React.CSSProperties}>{'0123456789'.split('').map((d) => <i key={d}>{d}</i>)}</span></span>
          ) : <span key={`s${k}`}>{s}</span>;
        })}
      </span>
    </span>
  );
}
