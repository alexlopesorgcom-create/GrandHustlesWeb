import type { Color } from './colores.ts';
import type { Texto } from './i18n.ts';

/** Colección de demostración. Nombres, precios y existencias son inventados para el prototipo. */
export const ESTILOS = {
  princesa: { es: 'Princesa', en: 'Ball gown' },
  volantes: { es: 'Volantes', en: 'Ruffled' },
  satin: { es: 'Satén liso', en: 'Satin' },
  charro: { es: 'Bordado charro', en: 'Charro embroidery' },
  capa: { es: 'Con capa', en: 'With cape' },
  hombros: { es: 'Hombros caídos', en: 'Off the shoulder' },
  flores: { es: 'Flores 3D', en: '3D flowers' },
} satisfies Record<string, Texto>;
export type Estilo = keyof typeof ESTILOS;

export const TALLAS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24] as const;
export type Talla = (typeof TALLAS)[number];

export const VISTAS = ['front', 'side', 'back', 'bod', 'hem'] as const;
export type Vista = (typeof VISTAS)[number];

export interface Vestido {
  slug: string;
  nombre: string;
  /** El primero es el color fotografiado en todas las vistas. */
  colores: [Color, ...Color[]];
  estilos: Estilo[];
  precio: number;
  linea: Texto;
  historia: Texto;
  tela: Texto;
  corpino: Texto;
  bajo: Texto;
  espalda: Texto;
  /** Punto de partida en el atelier. */
  atelier: string;
}

const CORSE: Texto = {
  es: 'Corsé de cinta cruzada, para ajustar el corpiño a tu cuerpo.',
  en: 'Lace-up corset back, so the bodice adjusts to you.',
};

export const VESTIDOS: Vestido[] = [
  {
    slug: 'azahar', nombre: 'Azahar', colores: ['marfil', 'champan', 'rosa'], estilos: ['princesa', 'flores', 'hombros'], precio: 1680,
    linea: { es: 'Tul marfil con flores de azahar', en: 'Ivory tulle with orange blossoms' },
    historia: { es: 'La flor del naranjo cae desde la cintura y se abre hacia el bajo, como si alguien la hubiera soltado de un puño.', en: 'Orange blossoms fall from the waist and scatter toward the hem, as if someone had just opened a hand.' },
    tela: { es: 'Cuatro capas de tul sobre forro de satén', en: 'Four layers of tulle over a satin lining' },
    corpino: { es: 'Escote corazón con encaje y hombros plisados.', en: 'Sweetheart neckline in lace with pleated shoulders.' },
    bajo: { es: 'Flores con pistilo dorado, más densas en la cintura y sueltas hacia el suelo.', en: 'Flowers with gold centers, denser at the waist and scattered toward the floor.' },
    espalda: CORSE, atelier: 'f=tul&e=corazon&m=caidas&cf=marfil&cc=marfil&b=flores&cb=perla',
  },
  {
    slug: 'candela', nombre: 'Candela', colores: ['champan', 'marfil', 'rosa', 'cielo'], estilos: ['princesa', 'hombros'], precio: 1940,
    linea: { es: 'Champán con destellos y encaje', en: 'Champagne with shimmer and lace' },
    historia: { es: 'Pensado para un salón a media luz: los destellos del tul se encienden cuando te mueves y descansan cuando te detienes.', en: 'Made for a dimly lit ballroom: the tulle lights up when you move and rests when you stop.' },
    tela: { es: 'Cinco capas de tul con destello dorado', en: 'Five layers of tulle with gold shimmer' },
    corpino: { es: 'Encaje simétrico sobre varillas y drapeado en los hombros.', en: 'Mirrored lace over boning, with a draped shoulder.' },
    bajo: { es: 'Cenefa de flores que sube desde el festón hasta media falda.', en: 'A floral border that climbs from the scalloped hem to mid-skirt.' },
    espalda: CORSE, atelier: 'f=tul&e=corazon&m=caidas&cf=champan&cc=champan&b=floral&cb=perla&brillo=1',
  },
  {
    slug: 'nacar', nombre: 'Nácar', colores: ['marfil', 'champan', 'negro'], estilos: ['satin'], precio: 1420,
    linea: { es: 'Satén liso con gran moño', en: 'Plain satin with an oversized bow' },
    historia: { es: 'Sin encaje ni brillo. Todo depende del corte, del peso de la tela y del moño que cierra la espalda.', en: 'No lace, no sparkle. Everything rests on the cut, the weight of the cloth and the bow that closes the back.' },
    tela: { es: 'Satén de caída pesada', en: 'Satin with a heavy drape' },
    corpino: { es: 'Escote recto y costuras limpias.', en: 'Straight neckline and clean seams.' },
    bajo: { es: 'Pliegues hondos que llegan enteros al suelo.', en: 'Deep folds that run unbroken to the floor.' },
    espalda: { es: 'Botones forrados y moño con cintas largas.', en: 'Covered buttons and a bow with long ribbon tails.' }, atelier: 'f=saten&e=recto&m=ninguna&cf=marfil&cc=marfil&b=liso&cb=perla&mono=1',
  },
  {
    slug: 'castilla', nombre: 'Rosa de Castilla', colores: ['rosa', 'marfil', 'lavanda'], estilos: ['volantes'], precio: 1560,
    linea: { es: 'Volantes de organza y mangas globo', en: 'Organza ruffles and puff sleeves' },
    historia: { es: 'Seis volantes que se abren uno sobre otro, como la rosa que le da nombre.', en: 'Six ruffles opening one over another, like the rose it is named for.' },
    tela: { es: 'Organza con ribete de satén', en: 'Organza trimmed in satin' },
    corpino: { es: 'Encaje claro y mangas globo fruncidas.', en: 'Pale lace and gathered puff sleeves.' },
    bajo: { es: 'Cada volante lleva el borde ribeteado para que conserve la onda.', en: 'Every ruffle is edge-bound so it keeps its wave.' },
    espalda: CORSE, atelier: 'f=volantes&e=corazon&m=globo&cf=rosa&cc=rosa&b=liso&cb=perla',
  },
  {
    slug: 'bugambilia', nombre: 'Bugambilia', colores: ['fucsia', 'rojo', 'esmeralda'], estilos: ['volantes'], precio: 1490,
    linea: { es: 'Volantes en fucsia encendido', en: 'Ruffles in full fuchsia' },
    historia: { es: 'El color de las bardas en verano. Se ve desde el otro lado del salón y no pide permiso.', en: 'The color of garden walls in summer. You see it from across the room, and it does not ask permission.' },
    tela: { es: 'Organza tupida de doble cara', en: 'Dense double-faced organza' },
    corpino: { es: 'Escote corazón con encaje tono sobre tono.', en: 'Sweetheart neckline with tone-on-tone lace.' },
    bajo: { es: 'Volantes amplios con ribete más claro.', en: 'Wide ruffles with a lighter trim.' },
    espalda: CORSE, atelier: 'f=volantes&e=corazon&m=ninguna&cf=fucsia&cc=fucsia&b=liso&cb=perla',
  },
  {
    slug: 'granada', nombre: 'Granada', colores: ['vino', 'noche', 'esmeralda'], estilos: ['satin', 'hombros'], precio: 2180,
    linea: { es: 'Satén vino con bordado dorado', en: 'Burgundy satin with gold embroidery' },
    historia: { es: 'Rojo profundo por fuera y oro cuando se abre a la luz. El bordado sube desde la cola y se deshace antes de la cintura.', en: 'Deep red until the light opens it into gold. The embroidery climbs from the train and dissolves before the waist.' },
    tela: { es: 'Satén de cuerpo con cola corta', en: 'Structured satin with a short train' },
    corpino: { es: 'Bordado metálico en espejo y hombros plisados.', en: 'Mirrored metallic embroidery and pleated shoulders.' },
    bajo: { es: 'Cenefa floral en hilo dorado.', en: 'Floral border in gold thread.' },
    espalda: CORSE, atelier: 'f=saten&e=corazon&m=caidas&cf=vino&cc=vino&b=floral&cb=oro',
  },
  {
    slug: 'jacaranda', nombre: 'Jacaranda', colores: ['lavanda', 'rosa', 'cielo'], estilos: ['princesa', 'flores'], precio: 1720,
    linea: { es: 'Lavanda con flores y mangas globo', en: 'Lavender with flowers and puff sleeves' },
    historia: { es: 'Las flores se juntan en el bajo como se juntan en la banqueta cuando la jacaranda se sacude.', en: 'The flowers gather at the hem the way they gather on the sidewalk when a jacaranda shakes loose.' },
    tela: { es: 'Tul con destello plateado', en: 'Tulle with silver shimmer' },
    corpino: { es: 'Encaje lavanda y mangas de tul transparente.', en: 'Lavender lace and sheer tulle sleeves.' },
    bajo: { es: 'Flores sueltas, más densas cerca del suelo.', en: 'Loose flowers, denser near the floor.' },
    espalda: CORSE, atelier: 'f=tul&e=corazon&m=globo&cf=lavanda&cc=lavanda&b=flores&cb=perla&brillo=1',
  },
  {
    slug: 'rocio', nombre: 'Rocío', colores: ['cielo', 'marfil', 'lavanda'], estilos: ['princesa', 'capa'], precio: 1880,
    linea: { es: 'Azul cielo con capa larga', en: 'Sky blue with a long cape' },
    historia: { es: 'Una capa que nace en los hombros y tarda en llegar. Entras tú, y después entra el vestido.', en: 'A cape that starts at the shoulders and takes its time. You walk in, and then the gown does.' },
    tela: { es: 'Cinco capas de tul con destello de plata', en: 'Five layers of tulle with silver shimmer' },
    corpino: { es: 'Encaje blanco sobre azul y cinturón plateado.', en: 'White lace over blue with a silver belt.' },
    bajo: { es: 'Tul al vuelo, sin cenefa.', en: 'Free-floating tulle, no border.' },
    espalda: { es: 'Capa de tul que se sujeta en los hombros, con corsé debajo.', en: 'A tulle cape fixed at the shoulders, with a corset back beneath.' }, atelier: 'f=tul&e=corazon&m=ninguna&cf=cielo&cc=cielo&b=liso&cb=plata&brillo=1&capa=1&cinturon=1',
  },
  {
    slug: 'medianoche', nombre: 'Medianoche', colores: ['noche', 'vino', 'negro'], estilos: ['princesa'], precio: 1990,
    linea: { es: 'Azul noche con bordado de plata', en: 'Midnight blue with silver embroidery' },
    historia: { es: 'El bordado cae desde la cintura como la primera nevada y la falda queda en puro cielo.', en: 'Embroidery falls from the waist like a first snow, and the skirt is left as pure sky.' },
    tela: { es: 'Tul azul con destello cerrado', en: 'Blue tulle with dense shimmer' },
    corpino: { es: 'Escote en V con tul ilusión hasta el cuello.', en: 'V neckline with illusion tulle to the collar.' },
    bajo: { es: 'Destello continuo hasta el suelo.', en: 'Unbroken shimmer down to the floor.' },
    espalda: CORSE, atelier: 'f=tul&e=v&m=ninguna&cf=noche&cc=noche&b=liso&cb=plata&brillo=1',
  },
  {
    slug: 'laurel', nombre: 'Laurel', colores: ['esmeralda', 'vino', 'noche'], estilos: ['princesa', 'capa'], precio: 2260,
    linea: { es: 'Esmeralda y oro, con capa', en: 'Emerald and gold, with a cape' },
    historia: { es: 'Ramas doradas que crecen desde el bajo. La capa las cubre al caminar y las descubre al girar.', en: 'Gold branches growing from the hem. The cape veils them as you walk and reveals them as you turn.' },
    tela: { es: 'Tul esmeralda con destello dorado', en: 'Emerald tulle with gold shimmer' },
    corpino: { es: 'Bordado metálico y escote en V con tul ilusión.', en: 'Metallic embroidery and a V neckline with illusion tulle.' },
    bajo: { es: 'Cenefa alta de flores y hojas en hilo dorado.', en: 'A tall border of flowers and leaves in gold thread.' },
    espalda: { es: 'Capa de tul sobre corsé de cinta.', en: 'Tulle cape over a lace-up corset.' }, atelier: 'f=tul&e=v&m=ninguna&cf=esmeralda&cc=esmeralda&b=floral&cb=oro&brillo=1&capa=1',
  },
  {
    slug: 'trigo', nombre: 'Trigo', colores: ['dorado', 'champan', 'rosa'], estilos: ['princesa'], precio: 1590,
    linea: { es: 'Dorado de línea más suave', en: 'Gold with a softer line' },
    historia: { es: 'Menos vuelo y más movimiento. Para bailar toda la noche sin pedir espacio.', en: 'Less volume, more movement. For dancing all night without asking for room.' },
    tela: { es: 'Tres capas de tul dorado', en: 'Three layers of gold tulle' },
    corpino: { es: 'Encaje dorado y escote en V.', en: 'Gold lace and a V neckline.' },
    bajo: { es: 'Cenefa tono sobre tono con cola corta.', en: 'Tone-on-tone border with a short train.' },
    espalda: CORSE, atelier: 'f=linea&e=v&m=ninguna&cf=dorado&cc=dorado&b=floral&cb=oro&brillo=1',
  },
  {
    slug: 'obsidiana', nombre: 'Obsidiana', colores: ['negro', 'rojo', 'marfil'], estilos: ['satin', 'charro', 'hombros'], precio: 2340,
    linea: { es: 'Satén negro con greca charra', en: 'Black satin with a charro border' },
    historia: { es: 'La greca viene del traje charro: roleos, flores y botonadura, llevados al bajo de una falda de gala.', en: 'The border comes from the charro suit: scrolls, flowers and studs, carried to the hem of a formal skirt.' },
    tela: { es: 'Satén negro de cuerpo', en: 'Structured black satin' },
    corpino: { es: 'Bordado dorado, escote recto y hombros plisados.', en: 'Gold embroidery, straight neckline and pleated shoulders.' },
    bajo: { es: 'Roleos en hilo dorado sobre doble cordón.', en: 'Gold-thread scrollwork over a double cord.' },
    espalda: CORSE, atelier: 'f=saten&e=recto&m=caidas&cf=negro&cc=negro&b=roleos&cb=oro',
  },
];

export const vestido = (slug: string) => VESTIDOS.find((v) => v.slug === slug);

/** Los tres detalles que la portada muestra a gran tamaño. */
const AMPLIADAS = ['azahar-bod', 'granada-hem', 'obsidiana-hem'];
/** Anchos publicados de cada fotografía: el primer color llega más lejos que las variantes. */
export const anchosDe = (slug: string, color: Color, vista: Vista): readonly number[] =>
  vestido(slug)?.colores[0] !== color ? [480, 810] : AMPLIADAS.includes(`${slug}-${vista}`) ? [480, 810, 1080, 1620] : [480, 810, 1080];
export const vecinos = (slug: string): [Vestido, Vestido] => {
  const i = VESTIDOS.findIndex((v) => v.slug === slug);
  const n = VESTIDOS.length;
  return [VESTIDOS[(i - 1 + n) % n]!, VESTIDOS[(i + 1) % n]!];
};

/** Existencias simuladas: deterministas, para que el servidor y el navegador coincidan. */
export const existenciaInicial = (slug: string, talla: Talla): number => {
  let h = 7;
  for (const c of `${slug}${talla}`) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return [0, 2, 1, 3, 0, 1, 2, 4][h % 8]!;
};

export interface Filtros {
  colores: Color[];
  tallas: Talla[];
  estilos: Estilo[];
}
export type Orden = 'coleccion' | 'menor' | 'mayor';

/** Dentro de cada grupo suma; entre grupos, exige. */
export const filtrar = (
  lista: Vestido[],
  f: Filtros,
  orden: Orden = 'coleccion',
  existencia: (slug: string, t: Talla) => number = existenciaInicial,
): Vestido[] => {
  const r = lista.filter(
    (v) =>
      (!f.colores.length || f.colores.some((c) => v.colores.includes(c))) &&
      (!f.estilos.length || f.estilos.some((e) => v.estilos.includes(e))) &&
      (!f.tallas.length || f.tallas.some((t) => existencia(v.slug, t) > 0)),
  );
  if (orden === 'menor') return r.toSorted((a, b) => a.precio - b.precio);
  if (orden === 'mayor') return r.toSorted((a, b) => b.precio - a.precio);
  return r;
};
