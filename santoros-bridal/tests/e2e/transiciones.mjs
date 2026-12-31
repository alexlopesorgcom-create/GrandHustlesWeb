import { assert, distancia, expect, prueba } from './marco.mjs';

/** Frena las transiciones de página casi hasta pararlas, para poder mirarlas en un instante exacto. */
async function camaraLenta(p, contexto) {
  const s = await contexto.newCDPSession(p);
  await s.send('Animation.enable');
  await s.send('Animation.setPlaybackRate', { playbackRate: 0.0001 });
  await p.evaluate(() => {
    const original = document.startViewTransition.bind(document);
    document.startViewTransition = (x) => { const t = original(x); t.ready.then(() => { window.lista = true; }, () => {}); return t; };
  });
  return {
    empieza: () => p.waitForFunction(() => window.lista),
    /** Lleva todas las capas a `ms` milisegundos del comienzo. */
    a: (ms) => p.evaluate((ms) => {
      for (const x of document.getAnimations()) if (x.effect?.pseudoElement?.startsWith('::view-transition')) x.currentTime = Math.min(ms, x.effect.getComputedTiming().endTime - 0.01);
    }, ms),
    capa: (nombre) => p.evaluate((n) => { const c = getComputedStyle(document.documentElement, `::view-transition-group(${n})`); return { z: c.zIndex, opacidad: c.opacity }; }, nombre),
    suelta: async () => {
      await s.send('Animation.setPlaybackRate', { playbackRate: 1 });
      await p.evaluate(() => { for (const x of document.getAnimations()) if (x.effect?.pseudoElement?.startsWith('::view-transition')) x.finish(); });
    },
  };
}
/** Cuántas transiciones de página se han puesto en marcha desde que se llama. */
const cuenta = async (p) => {
  await p.evaluate(() => {
    const original = document.startViewTransition.bind(document);
    window.cambios = 0;
    document.startViewTransition = (x) => { window.cambios += 1; return original(x); };
  });
  return () => p.evaluate(() => window.cambios);
};

for (const movil of [false, true]) {
  prueba(`transición${movil ? ' móvil' : ''}: un solo vestido viaja de la tarjeta a su ficha, por encima de las dos páginas`, async ({ p, contexto, ir }) => {
    await ir('/es/vestidos');
    const enlace = p.locator('main a[href$="/vestidos/granada"]').first();
    await enlace.scrollIntoViewIfNeeded();
    await p.waitForTimeout(500);
    const lenta = await camaraLenta(p, contexto);
    // Sin pasar el ratón por encima: la tarjeta enseñaría el vestido girado y aquí se compara la misma foto.
    await (movil ? enlace.tap() : enlace.evaluate((x) => x.click()));
    await lenta.empieza();
    const z = async (n) => (await lenta.capa(n)).z;
    const vecinas = await p.evaluate(() => [...new Set(document.getAnimations().map((x) => /old\((vestido-[^)]+)\)/.exec(x.effect?.pseudoElement)?.[1]).filter((n) => n && n !== 'vestido-granada'))]);
    for (const n of vecinas) assert.equal(await z(n), '1', `${n} se pinta sobre el vestido que viaja`);
    assert.deepEqual([await z('vestido-granada'), await z('cabecera'), await z('cinta')], ['2', '4', '6'], 'orden de las capas');
    const marco = () => p.evaluate(() => {
      const c = getComputedStyle(document.documentElement, '::view-transition-group(vestido-granada)'), m = new DOMMatrix(c.transform);
      const r = { x: m.e, y: m.f, width: parseFloat(c.width), height: parseFloat(c.height) };
      // La falda: el centro de la foto, lejos de la cabecera y del borde de la ventana.
      const y = Math.max(r.y + r.height * 0.45, 140);
      return { x: r.x + r.width * 0.3, y, width: r.width * 0.4, height: Math.min(r.y + r.height * 0.75, innerHeight) - y };
    });
    for (const ms of [120, 300, 520, 760]) {
      await lenta.a(ms);
      const clip = await marco();
      const foto = async (css) => {
        const estilo = await p.addStyleTag({ content: `:root { --prueba: 1 } ${css}` });
        const f = (await p.screenshot({ clip })).toString('base64');
        await estilo.evaluate((n) => n.remove());
        return f;
      };
      const [entera, sale, entra] = [
        await foto(''),
        await foto('::view-transition-old(vestido-granada) { opacity: 1 !important } ::view-transition-new(vestido-granada) { opacity: 0 !important }'),
        await foto('::view-transition-old(vestido-granada) { opacity: 0 !important } ::view-transition-new(vestido-granada) { opacity: 1 !important }'),
      ];
      const { rojo } = await distancia(p, entera, entera);
      assert.ok(rojo > 60, `a los ${ms} ms no se ve el vestido rojo en su sitio (${rojo})`);
      const { media } = await distancia(p, sale, entra);
      assert.ok(media < 14, `a los ${ms} ms la foto que sale y la que entra no coinciden (${media})`);
    }
    await lenta.suelta();
    await expect(p.getByRole('heading', { level: 1, name: 'Granada' })).toBeVisible();
  }, { movil });
}

prueba('transición móvil: el menú y la bolsa esperan a la página nueva y luego se retiran', async ({ p, ir }) => {
  await ir('/es/vestidos');
  // Apunta en qué dirección estaba el navegador al cerrarse cada diálogo.
  await p.evaluate(() => {
    window.cierres = [];
    new MutationObserver((ms) => ms.forEach((m) => m.target.matches('dialog:not([open])') && window.cierres.push(location.pathname))).observe(document.body, { subtree: true, attributeFilter: ['open'] });
  });
  await p.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
  await p.getByRole('button', { name: 'Menú' }).tap();
  await p.getByRole('dialog', { name: 'Menú' }).getByRole('link', { name: 'Eventos' }).tap();
  await expect(p.getByRole('dialog')).toHaveCount(0);
  await expect(p.getByRole('heading', { level: 1, name: 'La noche completa' })).toBeVisible();
  await expect.poll(() => p.evaluate(() => scrollY)).toBe(0);
  await expect(p.locator('html')).not.toHaveAttribute('data-dialogo');

  await p.getByRole('button', { name: /^Bolsa/ }).first().tap();
  await p.getByRole('dialog', { name: 'Bolsa' }).getByRole('link', { name: 'Ir al pago de demostración' }).tap();
  await expect(p).toHaveURL(/\/es\/checkout$/);
  await expect(p.getByRole('dialog')).toHaveCount(0);
  await expect(p.locator('html')).not.toHaveAttribute('data-dialogo');
  assert.deepEqual(await p.evaluate(() => window.cierres), ['/es/eventos', '/es/checkout']);

  // El enlace a la página en la que ya se está cierra sin más.
  await ir('/es/eventos');
  await p.getByRole('button', { name: 'Menú' }).tap();
  await p.getByRole('dialog', { name: 'Menú' }).getByRole('link', { name: 'Eventos' }).tap();
  await expect(p.getByRole('dialog')).toHaveCount(0);
}, { movil: true, inicio: { bolsa: [{ id: 'A-1', tipo: 'vestido', slug: 'granada', color: 'vino', talla: 8, cantidad: 1, precio: 2180 }] } });

prueba('transición móvil: en una red lenta, el hilo cose la palabra pulsada hasta que llega la página', async ({ p, ir }) => {
  await p.route(/\/eventos\b.*_rsc/, async (r) => { await new Promise((x) => setTimeout(x, 1500)); await r.continue(); });
  await ir('/es/vestidos');
  await p.getByRole('button', { name: 'Menú' }).tap();
  const enlace = p.getByRole('dialog', { name: 'Menú' }).getByRole('link', { name: 'Eventos' });
  await enlace.tap();
  await expect(enlace.locator('[data-espera]')).toHaveCount(1);
  await expect.poll(() => enlace.locator('span').first().evaluate((x) => getComputedStyle(x, '::after').clipPath), { timeout: 1500 }).not.toBe('inset(0px 100% 0px 0px)');
  await expect(p.getByRole('heading', { level: 1, name: 'La noche completa' })).toBeVisible();
  await expect(p.getByRole('dialog')).toHaveCount(0);
}, { movil: true });

prueba('transición: del visor de salones a la cotización se funde, sin corte', async ({ p, contexto, ir }) => {
  await ir('/es/eventos');
  await p.getByRole('button', { name: 'Ampliar: Salón de los arcos' }).click();
  const enlace = p.getByRole('dialog').getByRole('link', { name: 'Usar en mi cotización' });
  await expect(enlace).toBeVisible();
  await p.waitForTimeout(700);
  const foto = async () => (await p.screenshot({ clip: { x: 300, y: 200, width: 800, height: 400 } })).toString('base64');
  const visor = await foto();
  const lenta = await camaraLenta(p, contexto);
  await enlace.click();
  await lenta.empieza();
  await lenta.a(20);
  assert.equal((await lenta.capa('root')).opacidad, '1');
  assert.ok((await distancia(p, visor, await foto())).media < 6, 'el visor desaparece de golpe');
  await lenta.suelta();
  await expect(p.locator('html')).not.toHaveAttribute('data-dialogo');
  await expect(p.getByRole('heading', { level: 1, name: 'Arma tu noche' })).toBeVisible();
});

prueba('transición móvil: al filtrar con el panel abierto nada se mueve por encima', async ({ p, ir }) => {
  await ir('/es/vestidos');
  await p.getByRole('button', { name: /^Filtros/ }).tap();
  const panel = p.getByRole('dialog', { name: 'Filtros' });
  await expect(panel).toBeVisible();
  const cambios = await cuenta(p);
  await panel.getByRole('button', { name: 'Vino' }).tap();
  await expect(panel.getByRole('button', { name: /^Ver \d+ vestidos?$/ })).toBeVisible();
  await p.waitForTimeout(400);
  assert.equal(await cambios(), 0, 'la cuadrícula se animó sobre el panel');
}, { movil: true });

prueba('transición: al quitar un favorito, los demás se reacomodan y deshacer lo devuelve a su sitio', async ({ p, ir }) => {
  await ir('/es/favoritos');
  const nombres = () => p.locator('main article h3').allTextContents();
  await expect.poll(nombres).toHaveLength(4);
  const antes = await nombres(), cambios = await cuenta(p);
  await p.getByRole('button', { name: 'Quitar de favoritos: Laurel' }).click();
  await expect.poll(nombres).toEqual(antes.filter((n) => n !== 'Laurel'));
  assert.ok(await cambios() >= 1, 'el hueco se cerró de golpe');
  await p.getByRole('button', { name: 'Deshacer' }).click();
  await expect.poll(nombres).toEqual(antes);
}, { inicio: { favoritos: ['granada', 'laurel', 'azahar', 'candela'] } });
