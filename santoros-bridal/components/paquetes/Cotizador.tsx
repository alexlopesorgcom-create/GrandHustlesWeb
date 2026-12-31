'use client';

import Link from 'next/link';
import { Casilla } from '@/components/base/Casilla';
import { Cuenta } from '@/components/base/Cuenta';
import { Foto } from '@/components/base/Foto';
import { PuntoCruz } from '@/components/base/Muestra';
import { useT } from '@/components/base/Textos';
import { cambiar, idCorto, useMontado } from '@/lib/almacen';
import { useConsulta } from '@/lib/consulta';
import { AFORO, ESCENAS } from '@/lib/eventos';
import { clave, sumaDias } from '@/lib/fechas';
import { con, dinero } from '@/lib/i18n';
import { avisar } from '@/lib/interfaz';
import { NEGOCIO } from '@/lib/negocio';
import { importe, INVITADOS, LISTA_SERVICIOS, PRESETS, saldo, SALONES, SERVICIOS, total, type Cotizacion, type SalonId, type ServicioId } from '@/lib/paquetes';
import { ruta } from '@/lib/rutas';
import { useBorrador } from '@/lib/traduccion';
import { Invitacion, textoSaldo } from './Invitacion';
import e from './paquetes.module.css';

const LUGARES = Object.keys(SALONES) as SalonId[];
type Preset = keyof typeof PRESETS;

/** Apunta la altura de la columna de la invitación, que crece con cada servicio. */
function mideAlto(n: HTMLElement | null) {
  if (!n) return;
  const ro = new ResizeObserver(() => n.style.setProperty('--alto', `${n.offsetHeight}px`));
  ro.observe(n);
  return () => ro.disconnect();
}

export function Cotizador() {
  const { t, lang } = useT();
  const p = t.paquetes;
  const enNavegador = useMontado();
  const pedido = new URLSearchParams(useConsulta()).get('salon');
  const [salon, setSalon] = useBorrador<SalonId | null>('paquete.salon', null);
  const [resto, setResto] = useBorrador<Omit<Cotizacion, 'salon'>>('paquete', { nombre: '', fecha: '', ...PRESETS.clasico });
  const c: Cotizacion = { ...resto, salon: salon ?? LUGARES.find((s) => s === pedido) ?? 'arcos' };
  const pon = (x: Partial<Omit<Cotizacion, 'salon'>>) => setResto((r) => ({ ...r, ...x }));
  const resta = saldo(c);
  const [minimo, maximo] = AFORO[c.salon];
  const cabe = c.invitados >= minimo && c.invitados <= maximo;

  const igual = (k: Preset) => PRESETS[k].invitados === c.invitados && PRESETS[k].servicios.length === c.servicios.length && PRESETS[k].servicios.every((s) => c.servicios.includes(s));
  const alterna = (id: ServicioId) => pon({ servicios: c.servicios.includes(id) ? c.servicios.filter((s) => s !== id) : LISTA_SERVICIOS.filter((s) => s === id || c.servicios.includes(s)) });
  const guardar = () => {
    cambiar((d) => ({ ...d, cotizaciones: [{ ...c, nombre: c.nombre.trim() || t.checkout.titular, id: idCorto('Q'), creada: clave(new Date()), total: total(c), estado: 'nueva', propia: true }, ...d.cotizaciones] }));
    avisar(p.guardada, { texto: t.nav.panel, href: ruta(lang, 'panel', '/cotizaciones') });
  };

  return (
    <div className={e.rejilla}>
      <div className={e.mandos} data-no-imprime="">
        <header className={e.cabeza}>
          <h1 className="t-3xl">{p.titulo}</h1>
          <p className="t-l">{p.intro}</p>
          <p className="nota">{p.demo} {p.llama} <a href={NEGOCIO.tel} className="cifra">{NEGOCIO.telefono}</a>.</p>
        </header>

        <div role="group" aria-labelledby="p-punto">
          <h2 id="p-punto" className={e.rotulo}>{p.punto}</h2>
          <div className={e.presets}>
            {(Object.keys(PRESETS) as Preset[]).map((k) => (
              <button key={k} type="button" aria-pressed={igual(k)} onClick={() => pon({ ...PRESETS[k] })}>
                <span className="t-xl">{p.presets[k]}</span>
                <span className="nota cifra">{con(p.personas, { n: PRESETS[k].invitados })}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={e.dos}>
          <div className="campo">
            <label htmlFor="p-nombre">{p.nombre}</label>
            <input id="p-nombre" autoComplete="off" maxLength={40} value={c.nombre} onChange={(ev) => pon({ nombre: ev.target.value })} aria-describedby="p-aqui" />
          </div>
          <div className="campo">
            <label htmlFor="p-fecha">{p.fecha}</label>
            <input id="p-fecha" type="date" value={c.fecha} min={enNavegador ? clave(sumaDias(new Date(), 1)) : undefined} onChange={(ev) => pon({ fecha: ev.target.value })} />
          </div>
          <p id="p-aqui" className="nota">{p.aqui}</p>
        </div>

        <div>
          <label htmlFor="p-inv" className={e.rotulo}>{p.invitados}</label>
          <div className={e.deslizador}>
            <output htmlFor="p-inv" className="t-2xl cifra">{c.invitados}</output>
            <input
              id="p-inv" type="range" min={INVITADOS.min} max={INVITADOS.max} step={INVITADOS.paso} value={c.invitados} aria-valuetext={con(p.personas, { n: c.invitados })}
              style={{ '--v': (c.invitados - INVITADOS.min) / (INVITADOS.max - INVITADOS.min) } as React.CSSProperties}
              onChange={(ev) => pon({ invitados: Number(ev.target.value) })}
            />
          </div>
          <p className="nota" role="status">{!cabe && con(p.aforo, { s: SALONES[c.salon][lang].toLowerCase(), a: minimo, b: maximo })}</p>
        </div>

        <div className={e.presupuesto}>
          <div>
            <label htmlFor="p-pres" className={e.rotulo}>{p.presupuesto}</label>
            <div className={e.monto}>
              <span aria-hidden="true">$</span>
              <input
                id="p-pres" inputMode="numeric" autoComplete="off" maxLength={7} aria-describedby="p-resta" value={c.presupuesto ? c.presupuesto.toLocaleString('en-US') : ''}
                onChange={(ev) => pon({ presupuesto: Number(ev.target.value.replace(/\D/g, '')) || undefined })}
              />
            </div>
            <p id="p-resta" className="nota" role="status">{resta === null ? p.opcional : textoSaldo(resta, p)}</p>
          </div>
          <blockquote className={e.lema}>
            <p className="t-l">{p.lema}</p>
            <footer className="nota">{p.lemaDe}</footer>
          </blockquote>
        </div>

        <fieldset>
          <legend className={e.rotulo}>{p.salon}</legend>
          <div className={e.salones}>
            {LUGARES.map((s) => (
              <label key={s}>
                <input type="radio" name="salon" className="oculto-visual" checked={c.salon === s} onChange={() => setSalon(s)} />
                <span className={e.salonFoto}><Foto {...ESCENAS[s]} alt="" sizes="(max-width: 960px) 46vw, 24vw" clase="foto-noche" />{c.salon === s && <PuntoCruz />}</span>
                <span>{SALONES[s][lang]}</span>
              </label>
            ))}
          </div>
          {!c.servicios.includes('salon') && <p className="nota">{p.noSalon}</p>}
        </fieldset>

        <div role="group" aria-labelledby="p-serv">
          <h2 id="p-serv" className={e.rotulo}>{p.servicios}</h2>
          <div className={e.servicios}>
            {LISTA_SERVICIOS.map((id) => (
              <Casilla
                key={id} activo={c.servicios.includes(id)} alCambiar={() => alterna(id)} detalle={dinero(importe(id, c.invitados, c.salon))}
                nombre={<>{SERVICIOS[id][lang]}<small>{SERVICIOS[id].detalle[lang]}</small></>}
              />
            ))}
          </div>
        </div>
      </div>

      <div ref={mideAlto} className={e.lado}>
        <Invitacion c={c} />
        <p className={`acciones ${e.acciones}`} data-no-imprime="">
          <button type="button" className="etiqueta" onClick={guardar} disabled={!c.servicios.length}>{p.guardar}</button>
          <button type="button" className="hilo" onClick={() => window.print()}>{p.imprimir}</button>
          <Link href={`${ruta(lang, 'citas')}?motivo=evento${c.fecha ? `&fecha=${c.fecha}` : ''}`} className="hilo">{p.cita}</Link>
        </p>
      </div>

      <a href="#invitacion" className={e.barra} data-no-imprime="">
        <span className="nota">{p.total}{resta !== null && <span className={e.barraSaldo}>{textoSaldo(resta, p)}</span>}</span>
        <span className="t-xl"><Cuenta n={total(c)} /></span>
      </a>
    </div>
  );
}
