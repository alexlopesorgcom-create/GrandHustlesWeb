import { assert, expect, prueba } from './marco.mjs';

const RUTAS = ['', '/vestidos', '/vestidos/azahar', '/atelier', '/eventos', '/paquetes', '/citas', '/favoritos', '/bolsa', '/checkout', '/prototipo', '/panel', '/panel/pedidos', '/panel/citas', '/panel/inventario', '/panel/cotizaciones'];
/** Una demo ya usada: dos vestidos y un diseño en la bolsa, y dos favoritos. */
const LLENA = {
  favoritos: ['castilla', 'bugambilia'],
  bolsa: [
    { id: 'A-1', tipo: 'vestido', slug: 'castilla', color: 'rosa', talla: 12, cantidad: 2, precio: 1560 },
    { id: 'A-2', tipo: 'vestido', slug: 'bugambilia', color: 'fucsia', talla: 16, cantidad: 1, precio: 1490 },
    { id: 'A-3', tipo: 'diseno', color: 'champan', talla: 8, cantidad: 1, precio: 1740, diseno: 'falda=tul' },
  ],
};
const MARCA = { es: 'Prototipo desarrollado por SHINOVARE', en: 'Prototype developed by SHINOVARE' };
/** La franja se ve de verdad: está en pantalla y nada la tapa. */
const franja = (p, texto) => p.evaluate((texto) => {
  const n = [...document.querySelectorAll('body *')].find((x) => x.childElementCount === 0 && x.textContent.trim() === texto);
  if (!n) return 'no está';
  const r = n.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight || r.width < 40) return `fuera de pantalla (${Math.round(r.top)})`;
  const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return e === n || n.contains(e) || e?.contains(n) ? 'visible' : `tapada por ${e?.tagName}.${e?.className}`;
}, texto);

for (const lang of ['es', 'en']) for (const movil of [false, true]) {
  prueba(`recorrido ${lang} ${movil ? 'móvil' : 'escritorio'}: identificación, títulos y sin desbordes`, async ({ p, ir }) => {
    for (const r of RUTAS) {
      const res = await ir(`/${lang}${r}`);
      const donde = `/${lang}${r}`;
      assert.equal(res.status(), 200, donde);
      assert.equal(await p.evaluate(() => document.documentElement.lang), lang, donde);
      await expect(p.locator('h1'), donde).toHaveCount(1);
      assert.equal(await franja(p, MARCA[lang]), 'visible', `${donde} arriba`);
      await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      await p.waitForTimeout(120);
      assert.equal(await franja(p, MARCA[lang]), 'visible', `${donde} abajo`);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${donde} se desborda a lo ancho`);
      assert.match(await p.locator('meta[name=robots]').getAttribute('content'), /noindex/, donde);
      const rotas = await p.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc).map((i) => i.currentSrc));
      assert.deepEqual(rotas, [], donde);
    }
  }, { movil });
}

prueba('anchos de 280 a 1920 sin desbordes', async ({ p, ir }) => {
  for (const r of ['', '/vestidos', '/vestidos/castilla', '/atelier', '/eventos', '/paquetes', '/citas', '/bolsa', '/checkout', '/panel', '/panel/pedidos', '/panel/citas', '/panel/inventario']) {
    await ir(`/es${r}`);
    for (const w of [280, 320, 360, 600, 768, 932, 961, 1024, 1240, 1920]) {
      await p.setViewportSize({ width: w, height: 800 });
      await p.waitForTimeout(90);
      const d = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(d <= 0, `/es${r} a ${w}px se desborda ${d}px`);
    }
  }
});

/** Palabras y cifras que se parten a media palabra por falta de sitio. Tras un guion sí pueden saltar, salvo en códigos y teléfonos. */
const partidas = () => {
  const malas = new Set();
  const trozo = document.createRange();
  const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = textos.nextNode());) {
    const e = n.parentElement;
    if (!n.textContent.trim() || e.closest('script, style, noscript, svg, option, .oculto-visual, dialog:not([open]), [popover]:not(:popover-open)')) continue;
    if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue;
    for (const m of n.textContent.matchAll(/(?=\S*\d)\S+|[^\s\-–—/]+[-–—/]?/g)) {
      trozo.setStart(n, m.index);
      trozo.setEnd(n, m.index + m[0].length);
      const alturas = [...trozo.getClientRects()].filter((r) => r.width > 0.5).map((r) => r.top);
      if (Math.max(...alturas) - Math.min(...alturas) > 4) malas.add(m[0]);
    }
  }
  return [...malas];
};
for (const lang of ['es', 'en']) {
  prueba(`textos ${lang}: ninguna palabra ni cifra se parte por falta de sitio`, async ({ p, ir }) => {
    for (const r of [...RUTAS, '/vestidos/castilla', '/vestidos/bugambilia']) {
      await ir(`/${lang}${r}`);
      if (r === '/paquetes') {
        // El caso más ancho: tres cifras de invitados y todos los servicios.
        await p.getByRole('slider').fill('300');
        while (await p.getByRole('checkbox', { checked: false }).count()) await p.getByRole('checkbox', { checked: false }).first().click();
      }
      for (const w of [280, 320, 390, 768, 961, 1024, 1241, 1440]) {
        await p.setViewportSize({ width: w, height: 900 });
        await p.waitForTimeout(80);
        assert.deepEqual(await p.evaluate(partidas), [], `/${lang}${r} a ${w}px`);
      }
      await p.setViewportSize({ width: 1440, height: 900 });
    }
  }, { inicio: LLENA });
}

prueba('el encaje del pie no tapa botones ni enlaces', async ({ p, ir }) => {
  for (const ancho of [390, 1024, 1920]) {
    await p.setViewportSize({ width: ancho, height: 900 });
    for (const r of ['/vestidos', '/vestidos/laurel', '/atelier', '/citas', '/prototipo']) {
      await ir(`/es${r}`);
      const tapados = await p.evaluate(async () => {
        const sal = [];
        for (const x of document.querySelectorAll('main :is(a, button, input)')) {
          if (!x.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || x.closest('dialog')) continue;
          x.scrollIntoView({ block: 'center', behavior: 'instant' });
          const c = x.getBoundingClientRect();
          for (const en of document.querySelectorAll('[class*=encaje]')) {
            const t = en.getBoundingClientRect();
            if (!t.height || c.bottom <= t.top + t.height * .15 || c.top >= t.bottom) continue;
            en.style.pointerEvents = 'auto';
            if (document.elementFromPoint(c.left + c.width / 2, (Math.max(c.top, t.top) + Math.min(c.bottom, t.bottom)) / 2) === en) sal.push(x.getAttribute('aria-label') ?? x.textContent.trim().slice(0, 30));
            en.style.pointerEvents = '';
          }
        }
        return sal;
      });
      assert.deepEqual(tapados, [], `/es${r} a ${ancho}px`);
    }
  }
}, { quieto: true });

prueba('idioma: cambia la misma página y conserva filtros y datos', async ({ p, ir }) => {
  await ir('/es/vestidos?color=vino');
  await expect(p.getByRole('status').filter({ hasText: 'vestido' })).toHaveText('3 vestidos');
  await p.getByRole('button', { name: 'Guardar en favoritos: Granada' }).click();
  await p.getByRole('link', { name: 'English' }).first().click();
  await expect(p).toHaveURL(/\/en\/vestidos\?color=vino$/);
  await expect(p.getByRole('status').filter({ hasText: 'gown' })).toHaveText('3 gowns');
  await expect(p.getByRole('button', { name: 'Remove from favorites: Granada' })).toHaveAttribute('aria-pressed', 'true');
  await p.getByRole('link', { name: 'Español' }).first().click();
  await expect(p).toHaveURL(/\/es\/vestidos\?color=vino$/);
});

prueba('idioma: a media cotización cambian las palabras, no lo elegido ni el sitio', async ({ p, ir }) => {
  await ir('/es/paquetes');
  await p.getByRole('button', { name: /^Gran gala/ }).click();
  await p.getByLabel('Nombre de la quinceañera').fill('Sofía');
  await p.getByRole('radio', { name: 'Invernadero' }).check({ force: true });
  await p.getByRole('checkbox', { name: /Banquete/ }).click();
  await p.waitForTimeout(900);
  await p.evaluate(() => { window.mismaVisita = true; scrollTo({ top: 760, behavior: 'instant' }); });
  const alto = () => p.locator('label[for=p-inv]').evaluate((x) => Math.round(x.getBoundingClientRect().top));
  const total = (await p.locator('#invitacion').innerText()).match(/\$\d\d,\d{3}/)?.[0];
  const antes = await alto();
  await p.getByRole('link', { name: 'English' }).first().evaluate((x) => x.click());
  await expect(p.locator('html')).toHaveAttribute('lang', 'en');
  await expect(p.getByRole('heading', { level: 1, name: 'Build your night' })).toBeAttached();
  assert.equal(await p.evaluate(() => window.mismaVisita), true, 'cambiar de idioma recargó la página');
  assert.ok(Math.abs(await alto() - antes) <= 40, 'la página se movió');
  const inv = p.locator('#invitacion');
  await expect(inv).toContainText('Sofía');
  await expect(inv).toContainText('Glasshouse, 200 guests');
  assert.equal((await inv.innerText()).match(/\$\d\d,\d{3}/)?.[0], total);
  await expect(p.getByRole('checkbox', { name: /Catering/ })).not.toBeChecked();
});

prueba('direcciones sin idioma y página inexistente', async ({ p, ir }) => {
  await ir('/');
  await expect(p).toHaveURL(/\/es$/);
  await ir('/vestidos/azahar');
  await expect(p).toHaveURL(/\/es\/vestidos\/azahar$/);
  for (const [ruta, titulo] of [['/es/no-existe', 'Esta página no está en el perchero'], ['/en/vestidos/no-existe', 'This page isn’t on the rail']]) {
    const r = await ir(ruta);
    assert.equal(r.status(), 404);
    await expect(p.getByRole('heading', { level: 1 })).toHaveText(titulo);
    await expect(p).toHaveTitle(`${titulo} | Santoro’s Bridal`);
  }
}, { permite: /404/ });

prueba('compartir el enlace: tarjeta con la marca, imagen que carga y fuera de buscadores', async ({ p, ir, base }) => {
  for (const [ruta, titulo, marca] of [['/es', 'Santoro’s Bridal: vestidos de quinceañera en Santa Ana', MARCA.es], ['/es/vestidos/laurel', 'Laurel | Santoro’s Bridal', MARCA.es], ['/es/panel', 'Panel de la tienda | Santoro’s Bridal', MARCA.es], ['/en', 'Santoro’s Bridal: quinceañera gowns in Santa Ana', MARCA.en]]) {
    await ir(ruta);
    const og = (k) => p.locator(`meta[property="og:${k}"]`).getAttribute('content');
    assert.equal(await og('title'), titulo);
    assert.equal((await og('description')).split(marca).length, 2, `${ruta}: la marca aparece una sola vez`);
    const imagen = new URL(await og('image'));
    if (!base.includes('localhost')) assert.notEqual(imagen.hostname, 'localhost', 'La imagen necesita la dirección pública');
    const [estado, tipo] = await p.evaluate((u) => fetch(u).then((r) => [r.status, r.headers.get('content-type')]), imagen.pathname);
    assert.equal(estado, 200); assert.match(tipo, /image\/jpeg/);
  }
  // Los buscadores solo obedecen «noindex» si se les deja leer la página.
  assert.doesNotMatch(await p.evaluate(() => fetch('/robots.txt').then((r) => r.text())), /Disallow: \//);
});

prueba('cabeceras de seguridad', async ({ ir }) => {
  const h = (await ir('/es')).headers();
  assert.match(h['content-security-policy'], /default-src 'self'/);
  assert.match(h['content-security-policy'], /form-action 'none'/);
  assert.match(h['x-robots-tag'], /noindex/);
  assert.equal(h['x-content-type-options'], 'nosniff');
  assert.equal(h['x-powered-by'], undefined);
});

prueba('menú móvil: abre, atrapa el foco, cierra con Escape y navega', async ({ p, ir }) => {
  await ir('/es');
  const boton = p.getByRole('button', { name: 'Menú' });
  await boton.tap();
  const menu = p.getByRole('dialog', { name: 'Menú' });
  await expect(menu).toBeVisible();
  for (let i = 0; i < 14; i++) await p.keyboard.press('Tab');
  assert.ok(await p.evaluate(() => document.activeElement === document.body || !!document.activeElement?.closest('dialog')), 'el foco salió del menú');
  await p.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(boton).toBeFocused();
  await boton.tap();
  await menu.getByRole('link', { name: 'Atelier' }).tap();
  await expect(p).toHaveURL(/\/es\/atelier$/);
  await expect(p.getByRole('heading', { level: 1, name: 'Atelier' })).toBeVisible();
}, { movil: true });

prueba('campos móviles: ninguno mide menos de 16 px, para que iOS no acerque la página', async ({ p, ir }) => {
  for (const r of ['/es/vestidos', '/es/citas', '/es/paquetes', '/es/panel/pedidos']) {
    await ir(r);
    await p.locator('main').locator('input, select').first().waitFor();
    const chicos = await p.locator('input:not([type=checkbox], [type=radio], [type=range]), select, textarea').evaluateAll((l) => l.filter((x) => parseFloat(getComputedStyle(x).fontSize) < 16).map((x) => x.getAttribute('aria-label') || x.name || x.id));
    assert.deepEqual(chicos, [], r);
  }
}, { movil: true });

prueba('teclado: el salto al contenido es lo primero', async ({ p, ir }) => {
  await ir('/es/vestidos');
  await p.keyboard.press('Tab');
  await expect(p.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await p.keyboard.press('Enter');
  await p.keyboard.press('Tab');
  assert.ok(await p.evaluate(() => !!document.activeElement?.closest('main')), 'el foco no llegó al contenido');
});

prueba('sin JavaScript el contenido se lee igual', async ({ p, ir }) => {
  await ir('/es');
  await expect(p.getByRole('heading', { name: 'Doce vestidos en el perchero' })).toBeVisible();
  await ir('/es/vestidos/granada');
  await expect(p.getByRole('heading', { level: 1, name: 'Granada' })).toBeVisible();
  await expect(p.getByText('$2,180').first()).toBeVisible();
  await ir('/es/vestidos');
  assert.ok(await p.getByRole('link', { name: 'Jacaranda' }).count() > 0);
  // En las páginas de noche la cabecera es clara desde el primer momento, antes de que llegue el código.
  for (const r of ['', '/eventos', '/paquetes']) {
    await ir(`/es${r}`);
    assert.equal(await p.locator('header').first().evaluate((x) => getComputedStyle(x).color), 'rgb(245, 238, 226)', `cabecera de /es${r}`);
  }
}, { js: false });

for (const movil of [false, true]) prueba(`reduced motion ${movil ? 'en móvil' : 'en escritorio'}: nada se mueve solo y todo queda a la vista`, async ({ p, ir }) => {
  for (const r of ['', '/vestidos', '/vestidos/obsidiana', '/eventos', '/panel']) {
    await ir(`/es${r}`);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 700) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(40); }
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `/es${r} no se desborda`);
    const activas = await p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.timeline === document.timeline && (a.effect?.getComputedTiming().duration ?? 0) > 50).map((a) => a.animationName ?? a.transitionProperty));
    assert.deepEqual(activas, [], `/es${r}`);
    const ocultos = await p.evaluate(() => [...document.querySelectorAll('main :is(h1, h2, h3, p, img)')].filter((x) => { const s = getComputedStyle(x); return x.checkVisibility() && (Number(s.opacity) < 0.5 || s.clipPath.startsWith('inset(100') ); }).map((x) => `${x.tagName} ${x.className} ${x.textContent.slice(0, 40)}`));
    assert.deepEqual(ocultos, [], `/es${r}`);
  }
}, { quieto: true, movil });

prueba('qué es real y qué es simulado: explica y borra los datos', async ({ p, ir, demo }) => {
  await ir('/es/prototipo');
  await expect(p.locator('main').getByText('1624 S Main St').first()).toBeVisible();
  assert.deepEqual((await demo()).favoritos, ['azahar']);
  await p.getByRole('button', { name: 'Borrar mis datos de la demo' }).click();
  await expect(p.getByText('Datos borrados de este navegador').first()).toBeVisible();
  assert.deepEqual((await demo()).favoritos, []);
}, { inicio: { favoritos: ['azahar'] } });

prueba('datos guardados dañados no rompen la demo', async ({ p, contexto, ir }) => {
  await contexto.addInitScript(() => localStorage.setItem('santoros-demo-v1', '{"favoritos":'));
  await ir('/es/favoritos');
  await expect(p.getByRole('heading', { level: 1, name: 'Aún no hay favoritos' })).toBeVisible();
  // Con la forma cambiada tampoco: se descarta solo lo que no encaja.
  await contexto.addInitScript(() => localStorage.setItem('santoros-demo-v1', '{"favoritos":["granada"],"bolsa":"x","existencias":[]}'));
  await ir('/es/favoritos');
  await expect(p.getByRole('link', { name: /^Granada/ }).first()).toBeVisible();
});

prueba('si algo falla, la franja sigue y la demo se puede reiniciar', async ({ p, contexto, ir }) => {
  await contexto.addInitScript(() => localStorage.setItem('santoros-demo-v1', '{"bolsa":[null]}'));
  await ir('/es/vestidos');
  await expect(p.getByRole('heading', { level: 1, name: 'Se soltó un hilo' })).toBeVisible();
  assert.equal(await franja(p, MARCA.es), 'visible');
  await p.getByRole('button', { name: 'Reiniciar la demo' }).click();
  await expect(p.getByRole('heading', { level: 1, name: 'Vestidos' })).toBeVisible();
}, { permite: /^(consola|excepción): |__nextjs/ });
