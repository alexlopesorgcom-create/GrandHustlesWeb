import e from './encaje.module.css';

/** Borde de encaje entre dos secciones: ramas del color de la que viene, creciendo sobre la que termina. */
export function Encaje({ hacia, alto = 'medio' }: { hacia: 'dia' | 'noche'; alto?: 'medio' | 'bajo' }) {
  return <div aria-hidden="true" className={`${e.encaje} ${e[hacia]} ${e[alto]}`} />;
}
