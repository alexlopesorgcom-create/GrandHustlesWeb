import { es, type Diccionario } from '../content/es.ts';
import { en } from '../content/en.ts';
import type { Idioma } from './i18n.ts';

const diccionarios: Record<Idioma, Diccionario> = { es, en };

/** Solo lo usa el servidor: al navegador viaja un único idioma. */
export const diccionario = (lang: Idioma): Diccionario => diccionarios[lang];
export type { Diccionario };
