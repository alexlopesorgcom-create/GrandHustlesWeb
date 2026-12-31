import e from './vuelta.module.css';

/**
 * La palabra lleva la virgulilla bordada: un hilo entra desde la izquierda,
 * borda la tilde a punto de satén y sigue de largo. Las unidades del SVG son
 * centésimas de em, así el bordado escala con la letra.
 */
export function Quinceanera() {
  return (
    <span className={e.palabra}>
      <span className="oculto-visual">quinceañera</span>
      <span aria-hidden="true" className={e.letras}>
        <span className={e.mitad}>quince</span>
        <span className={e.mitad}>
          a
          <span className={e.ene}>
            n
            <svg viewBox="-620 -60 1000 120" className={e.hebra} focusable="false">
              <defs>
                <pattern id="saten" width="1.7" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
                  <rect width="1.7" height="8" fill="#c2954a" />
                  <rect width=".85" height="8" fill="#eccb86" />
                  <rect x=".85" width=".3" height="8" fill="#8f6829" />
                </pattern>
              </defs>
              <path className={e.hiloIda} pathLength={1} d="M-620 14C-560 -6 -500 22 -430 10S-330 -18 -262 -2S-150 24 -96 8S-46 2 -24 7" />
              <path className={e.hiloVuelta} pathLength={1} d="M24 -9C52 -30 84 -22 118 -8S196 12 236 -4S318 -30 380 -12" />
              <path className={e.tilde} fill="url(#saten)" d="M-25.500 7.500C-19 -10 -8 -14.500 3.200 -6.600C11 -1 17 -.500 25.500 -9.500C19.500 8 8.500 12.600 -2.600 4.900C-10.500 -.700 -17 -1.800 -25.500 7.500Z" />
            </svg>
          </span>
          era
        </span>
      </span>
    </span>
  );
}
