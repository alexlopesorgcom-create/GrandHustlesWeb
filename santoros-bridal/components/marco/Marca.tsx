import e from './marco.module.css';

/** Rótulo propuesto. Si la tienda tiene logotipo, se sustituye aquí. */
export function Marca() {
  return (
    <span className={e.marca}>
      Santoro<span className={e.apostrofo}>’</span>s <i>Bridal</i>
    </span>
  );
}
