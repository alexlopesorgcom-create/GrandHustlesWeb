'use client';

import { useState } from 'react';
import { Dialogo } from '@/components/base/Dialogo';
import { useT } from '@/components/base/Textos';
import { TALLAS, type Talla } from '@/lib/catalogo';
import { con } from '@/lib/i18n';
import { CM, sugerir, TABLA, type Medidas } from '@/lib/tallas';
import e from './ficha.module.css';

export function GuiaTallas({ abierto, alCerrar, alUsar }: { abierto: boolean; alCerrar: () => void; alUsar: (t: Talla) => void }) {
  const { t } = useT();
  const f = t.ficha;
  const [cm, setCm] = useState(false);
  const [m, setM] = useState(['', '', '']);
  const nombres = [f.busto, f.cintura, f.cadera];
  const valores = m.map((x) => Number.parseFloat(x.replace(',', '.')) / (cm ? CM : 1)) as Medidas;
  const completas = valores.every((x) => Number.isFinite(x) && x > 0);
  const talla = completas ? sugerir(valores) : null;
  const unidad = (aCm: boolean) => {
    if (aCm === cm) return;
    setCm(aCm);
    // Las medidas ya escritas se convierten, no se pierden.
    setM(m.map((x) => { const n = Number.parseFloat(x.replace(',', '.')); return Number.isFinite(n) ? String(Math.round((aCm ? n * CM : n / CM) * 10) / 10) : ''; }));
  };
  const ver = (n: number) => (cm ? Math.round(n * CM) : n);

  return (
    <Dialogo abierto={abierto} alCerrar={alCerrar} titulo={f.guiaTitulo}>
      <p className="suave">{f.guiaTexto}</p>
      <div className={e.unidades} role="group" aria-label={`${f.pulgadas}, ${f.centimetros}`}>
        <button type="button" className="hilo" aria-pressed={!cm} onClick={() => unidad(false)}>{f.pulgadas}</button>
        <button type="button" className="hilo" aria-pressed={cm} onClick={() => unidad(true)}>{f.centimetros}</button>
      </div>
      <div className={e.medidas}>
        {nombres.map((n, i) => (
          <div key={n} className="campo">
            <label htmlFor={`medida-${i}`}>{n}</label>
            <input id={`medida-${i}`} inputMode="decimal" autoComplete="off" value={m[i]} maxLength={5} placeholder={String(ver(TABLA[8][i]!))} onChange={(ev) => setM(m.map((x, j) => (j === i ? ev.target.value.replace(/[^\d.,]/g, '') : x)))} />
          </div>
        ))}
      </div>
      <div className={e.sugerencia} role="status">
        {!completas ? <p className="suave">{f.faltan}</p> : talla === null ? <p>{f.fuera}</p> : (
          <>
            <p className="t-xl">{con(f.sugerida, { t: talla })}</p>
            <button type="button" className="etiqueta" onClick={() => { alUsar(talla); alCerrar(); }}>{con(f.usar, { t: talla })}</button>
          </>
        )}
      </div>
      <div className={e.tablaCaja} tabIndex={0} role="region" aria-label={f.guia}>
        <table className={e.tabla}>
          <thead><tr><th scope="col">{t.comun.talla}</th>{nombres.map((n) => <th key={n} scope="col">{n}</th>)}</tr></thead>
          <tbody>
            {TALLAS.map((x) => (
              <tr key={x} data-on={x === talla || undefined}><th scope="row">{x}</th>{TABLA[x].map((n, i) => <td key={i} className="cifra">{ver(n)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="nota">{f.tabla}</p>
    </Dialogo>
  );
}
