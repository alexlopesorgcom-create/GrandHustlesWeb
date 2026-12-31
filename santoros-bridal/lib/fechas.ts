import { local, type Idioma } from './i18n.ts';

/** Fechas locales en formato AAAA-MM-DD, sin husos ni conversiones. */
export const clave = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deClave = (k: string): Date => {
  const [a = 2000, m = 1, d = 1] = k.split('-').map(Number);
  return new Date(a, m - 1, d);
};
export const sumaDias = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const mesDe = (d: Date, n = 0) => new Date(d.getFullYear(), d.getMonth() + n, 1);

/** Semanas completas (lunes a domingo) que cubren el mes. */
export const rejilla = (mes: Date): Date[] => {
  const ini = mesDe(mes);
  const desfase = (ini.getDay() + 6) % 7;
  const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const n = Math.ceil((desfase + dias) / 7) * 7;
  return Array.from({ length: n }, (_, i) => sumaDias(ini, i - desfase));
};
export const fechaLarga = (k: string, lang: Idioma) =>
  new Intl.DateTimeFormat(local(lang), { weekday: 'long', day: 'numeric', month: 'long' }).format(deClave(k));
export const fechaCorta = (k: string, lang: Idioma) =>
  new Intl.DateTimeFormat(local(lang), { day: 'numeric', month: 'short' }).format(deClave(k));
export const fechaCompleta = (k: string, lang: Idioma) =>
  new Intl.DateTimeFormat(local(lang), { day: 'numeric', month: 'long', year: 'numeric' }).format(deClave(k));
export const nombreMes = (d: Date, lang: Idioma) => new Intl.DateTimeFormat(local(lang), { month: 'long', year: 'numeric' }).format(d);
export const hora = (h: string, lang: Idioma) => {
  const [hh = 0, mm = 0] = h.split(':').map(Number);
  return new Intl.DateTimeFormat(local(lang), { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(2000, 0, 1, hh, mm));
};

/** Agenda simulada: qué horas están libres un día concreto. */
export const HORAS = ['11:00', '12:00', '13:00', '14:30', '15:30', '16:30', '17:30'] as const;
const DESCANSA = ['01-01', '12-25'];
export const horasLibres = (k: string, ocupadas: string[] = []): string[] => {
  if (DESCANSA.includes(k.slice(5))) return [];
  let h = 11;
  for (const c of k) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return HORAS.filter((x, i) => ((h >> i) & 3) !== 0 && !ocupadas.includes(`${k} ${x}`));
};
