'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { FotoVestido } from '@/components/base/Foto';
import { PuntoCruz } from '@/components/base/Muestra';
import { useT } from '@/components/base/Textos';
import { cambiar, idCorto, useDemo, useMontado, type Cita } from '@/lib/almacen';
import { VESTIDOS, vestido } from '@/lib/catalogo';
import { useConsulta } from '@/lib/consulta';
import { clave, fechaCompleta, fechaLarga, hora, HORAS, horasLibres } from '@/lib/fechas';
import { con } from '@/lib/i18n';
import { avisar } from '@/lib/interfaz';
import { NEGOCIO } from '@/lib/negocio';
import { ruta } from '@/lib/rutas';
import { useBorrador } from '@/lib/traduccion';
import { Calendario } from './Calendario';
import e from './citas.module.css';

const MOTIVOS = ['prueba', 'medidas', 'evento'] as const;
/** Adónde va el foco cuando falta un dato. */
const FOCO = { dia: '[data-dia][tabindex="0"]', hora: 'input:not(:disabled)', nombre: '#c-nombre' };
type Motivo = (typeof MOTIVOS)[number];

export function ReservaCita() {
  const { t, lang } = useT();
  const c = t.citas;
  const enNavegador = useMontado();
  const p = new URLSearchParams(useConsulta());
  const citas = useDemo((d) => d.citas);
  const vigentes = citas.filter((x) => x.estado !== 'cancelada');
  const ocupadas = vigentes.map((x) => `${x.fecha} ${x.hora}`);

  const [motivo, setMotivo] = useBorrador<Motivo | null>('cita.motivo', null);
  const [dia, setDia] = useBorrador<string | null>('cita.dia', null);
  const [h, setH] = useBorrador<string | null>('cita.hora', null);
  const [nombre, setNombre] = useBorrador('cita.nombre', '');
  const [tel, setTel] = useBorrador('cita.tel', '');
  const [notas, setNotas] = useBorrador('cita.notas', '');
  const [traje, setTraje] = useBorrador<string | null>('cita.traje', null);
  const [error, setError] = useState<'dia' | 'hora' | 'nombre' | null>(null);
  const [hecha, setHecha] = useBorrador<Cita | null>('cita.hecha', null);
  const aviso = useRef<HTMLHeadingElement>(null);

  // La dirección puede traer el motivo, el día o el vestido ya elegidos.
  const m = motivo ?? (MOTIVOS.find((x) => x === p.get('motivo')) ?? 'prueba');
  const pedido = p.get('fecha');
  const fecha = dia ?? (enNavegador && pedido && pedido > clave(new Date()) && horasLibres(pedido, ocupadas).length ? pedido : null);
  const prenda = traje ?? (p.get('vestido') === 'diseno' || vestido(p.get('vestido') ?? '') ? p.get('vestido')! : '');
  const libres = fecha ? horasLibres(fecha, ocupadas) : [];
  const v = vestido(prenda);

  useEffect(() => { if (hecha) aviso.current?.focus(); }, [hecha]);

  const confirmar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const falta = !fecha ? 'dia' : !h ? 'hora' : !nombre.trim() ? 'nombre' : null;
    setError(falta);
    if (falta) {
      const el = document.getElementById(`cita-${falta}`);
      el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el?.querySelector<HTMLElement>(FOCO[falta])?.focus({ preventScroll: true });
      return;
    }
    const nueva: Cita = { id: idCorto('C'), fecha: fecha!, hora: h!, motivo: m, nombre: nombre.trim(), telefono: tel.replace(/\D/g, '').slice(-4) || undefined, notas: notas.trim() || undefined, vestido: prenda || undefined, estado: 'pendiente', propia: true };
    cambiar((d) => ({ ...d, citas: [...d.citas, nueva] }));
    setHecha(nueva);
    window.scrollTo({ top: 0 });
  };
  const cancelar = (x: Cita) => {
    const poner = (estado: Cita['estado']) => cambiar((d) => ({ ...d, citas: d.citas.map((y) => (y.id === x.id ? { ...y, estado } : y)) }));
    poner('cancelada');
    avisar(c.cancelada, { texto: t.comun.deshacer, alPulsar: () => poner(x.estado) });
  };

  if (hecha) {
    return (
      <div className={e.lista}>
        <h1 ref={aviso} tabIndex={-1} className="t-3xl">{c.listo}</h1>
        <p className="t-l">{con(c.listoTexto, { motivo: c.motivos[hecha.motivo].t, fecha: fechaLarga(hecha.fecha, lang), hora: hora(hecha.hora, lang) })}</p>
        <p className="suave">{c.demoHecha}</p>
        <p className="acciones">
          <Link href={ruta(lang, 'panel', '/citas')} className="etiqueta">{c.panel}</Link>
          <button type="button" className="hilo" onClick={() => { setHecha(null); setDia(null); setH(null); }}>{c.otra}</button>
        </p>
      </div>
    );
  }

  return (
    <>
      <header className={e.cabeza}>
        <h1 className="t-3xl">{c.titulo}</h1>
        <div>
          <p className="t-l">{c.intro}</p>
          <p className="nota">{c.demo} <a href={NEGOCIO.tel} className="cifra">{NEGOCIO.telefono}</a>.</p>
        </div>
      </header>

      <form className={e.rejilla} onSubmit={confirmar} noValidate>
        <div className={e.pasos}>
          <fieldset>
            <legend className="t-xl">{c.motivo}</legend>
            <div className={e.motivos}>
              {MOTIVOS.map((x) => (
                <label key={x} className={e.motivo}>
                  <input type="radio" name="motivo" className="oculto-visual" checked={m === x} onChange={() => setMotivo(x)} />
                  <span className={e.cruz}>{m === x && <PuntoCruz />}</span>
                  <span><b>{c.motivos[x].t}</b><span className="nota">{c.motivos[x].d}</span></span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset id="cita-dia">
            <legend className="t-xl">{c.dia}</legend>
            {enNavegador ? <Calendario key={pedido ?? ''} valor={fecha} ocupadas={ocupadas} alElegir={(k) => { setDia(k); setError(null); if (h && !horasLibres(k, ocupadas).includes(h)) setH(null); }} /> : <div className={e.reserva} />}
            {error === 'dia' && <p className="error" role="alert">{c.faltaDia}</p>}
            <p className="nota">{c.agenda}. {c.puntadas}</p>
          </fieldset>

          <fieldset id="cita-hora">
            <legend className="t-xl">{c.horaT}</legend>
            {!fecha && <p className="suave t-s">{c.antesDia}</p>}
            <div className={e.horas} data-espera={!fecha || undefined}>
              {HORAS.map((x) => {
                const libre = fecha !== null && libres.includes(x);
                return (
                  <label key={x} data-no={!libre || undefined}>
                    <input type="radio" name="hora" className="oculto-visual" disabled={!libre} checked={h === x} onChange={() => { setH(x); setError(null); }} />
                    <span className="cifra">{hora(x, lang)}</span>
                  </label>
                );
              })}
            </div>
            {error === 'hora' && <p className="error" role="alert">{c.faltaHora}</p>}
          </fieldset>

          <fieldset id="cita-nombre">
            <legend className="t-xl">{c.datos}</legend>
            <p className={e.privado}><span className="suave t-s">{c.privado}</span>
              <button type="button" className="hilo" onClick={() => { setNombre(t.checkout.titular); setTel('(714) 555-0132'); setError(null); }}>{c.ejemplo}</button>
            </p>
            <div className={e.campos}>
              <div className="campo">
                <label htmlFor="c-nombre">{c.nombre}</label>
                <input id="c-nombre" autoComplete="off" maxLength={60} value={nombre} aria-invalid={error === 'nombre'} aria-describedby={error === 'nombre' ? 'c-error' : undefined} onChange={(ev) => { setNombre(ev.target.value); setError(null); }} />
                {error === 'nombre' && <p id="c-error" className="error" role="alert">{c.faltaNombre}</p>}
              </div>
              <div className="campo">
                <label htmlFor="c-tel">{c.telefono} ({c.opcional})</label>
                <input id="c-tel" type="tel" inputMode="tel" autoComplete="off" maxLength={20} value={tel} onChange={(ev) => setTel(ev.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor="c-vestido">{c.vestido}</label>
                <select id="c-vestido" value={prenda} onChange={(ev) => setTraje(ev.target.value)}>
                  <option value="">{c.ninguno}</option>
                  <option value="diseno">{t.atelier.nombre}</option>
                  {VESTIDOS.map((x) => <option key={x.slug} value={x.slug}>{x.nombre}</option>)}
                </select>
              </div>
              <div className="campo">
                <label htmlFor="c-notas">{c.notas} ({c.opcional})</label>
                <textarea id="c-notas" rows={2} maxLength={140} value={notas} onChange={(ev) => setNotas(ev.target.value)} />
              </div>
            </div>
          </fieldset>
        </div>

        <aside className={e.boleto} aria-label={c.resumen}>
          {v && <div className={e.boletoFoto}><FotoVestido slug={v.slug} color={v.colores[0]} alt="" sizes="(max-width: 960px) 30vw, 22vw" /></div>}
          <div className={e.boletoTexto}>
            <p className="nota">{t.home.visita}</p>
            <p className="t-xl">{c.motivos[m].t}{v && <>, <i>{v.nombre}</i></>}{prenda === 'diseno' && <>, <i>{t.atelier.nombre.toLowerCase()}</i></>}</p>
            <dl>
              <div><dt>{t.panel.fecha}</dt><dd>{fecha ? fechaCompleta(fecha, lang) : c.dia}</dd></div>
              <div><dt>{c.horaCorta}</dt><dd>{h ? hora(h, lang) : c.horaT}</dd></div>
              <div><dt>{c.lugar}</dt><dd>{NEGOCIO.calle}<br />{NEGOCIO.ciudad}</dd></div>
            </dl>
            <button type="submit" className="etiqueta">{c.confirmar}</button>
          </div>
        </aside>
      </form>

      {vigentes.length > 0 && (
        <section className={e.tuyas} aria-labelledby="tuyas">
          <h2 id="tuyas" className="t-xl">{c.tuyas}</h2>
          <ul>
            {vigentes.toSorted((a, b) => `${a.fecha}${a.hora}`.localeCompare(`${b.fecha}${b.hora}`)).map((x) => (
              <li key={x.id}>
                <span className="t-l">{fechaLarga(x.fecha, lang)}, {hora(x.hora, lang)}</span>
                <span className="suave t-s">{c.motivos[x.motivo].t}</span>
                <button type="button" className="hilo" onClick={() => cancelar(x)} aria-label={`${c.cancelar}: ${fechaLarga(x.fecha, lang)}`}>{c.cancelar}</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
