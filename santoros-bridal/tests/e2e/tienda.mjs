import { assert, expect, prueba } from './marco.mjs';

const VESTIDO = (extra = {}) => ({ id: 'A-1', tipo: 'vestido', slug: 'granada', color: 'vino', talla: 8, cantidad: 1, precio: 2180, ...extra });
/** Suma de un lienzo: sirve para saber si el dibujo cambió. */
const huella = (p, sel) => p.locator(sel).first().evaluate((c) => {
  const k = document.createElement('canvas'); k.width = 48; k.height = 48;
  const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 48, 48);
  const d = x.getImageData(0, 0, 48, 48).data; let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) >>> 0; return h;
});

/* --- Portada --- */
prueba('portada: el vestido gira con el arrastre, con el mando y al bajar', async ({ p, ir }) => {
  await ir('/es');
  const lienzo = '[data-lienzo]', mando = p.getByRole('slider', { name: 'Girar el vestido' });
  await expect.poll(() => p.locator(lienzo).evaluate((c) => c.width), { timeout: 15000 }).not.toBe(300);
  await p.waitForLoadState('networkidle');
  const h0 = await huella(p, lienzo);
  await p.mouse.move(700, 560); await p.mouse.down(); await p.mouse.move(1000, 560, { steps: 14 }); await p.mouse.up();
  await p.waitForTimeout(1200);
  const h1 = await huella(p, lienzo);
  assert.notEqual(h1, h0, 'arrastrar no giró el vestido');
  await mando.focus(); await p.keyboard.press('Home'); await p.waitForTimeout(700);
  for (let i = 0; i < 20; i++) await p.keyboard.press('ArrowRight');
  await expect(mando).toHaveAttribute('aria-valuetext', 'De espaldas');
  await p.evaluate(() => { document.activeElement.blur(); scrollTo({ top: 1200, behavior: 'instant' }); });
  await expect(p.getByRole('heading', { name: 'El paso' })).toBeVisible();
});

prueba('portada: el texto, la palabra y el mando nunca se pisan, sea cual sea la ventana', async ({ p, ir }) => {
  const VENTANAS = [[360, 640], [390, 480], [390, 844], [430, 932], [600, 960], [640, 520], [768, 1024], [820, 900], [820, 1180], [960, 950], [1024, 768], [1100, 900], [1180, 820], [1200, 900], [1280, 720], [1366, 768], [1440, 900], [1536, 730], [1920, 1080], [2560, 1300], [844, 390]];
  for (const lang of ['es', 'en']) {
    await ir(`/${lang}`);
    for (const [width, height] of VENTANAS) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(120);
      const choques = await p.evaluate(() => {
        const caja = (x) => x.getBoundingClientRect();
        const escena = document.querySelector('[data-escena]');
        const botones = escena.querySelector('.acciones');
        const partes = { frase: botones.parentElement.querySelector('p'), botones, mando: escena.querySelector('label') };
        for (const [i, m] of [...escena.querySelectorAll('h1 [aria-hidden] > span')].entries()) partes[`palabra ${i + 1}`] = m;
        const nombres = Object.keys(partes).filter((n) => caja(partes[n]).width > 2);
        return nombres.flatMap((a, i) => nombres.slice(i + 1).filter((b) => {
          const x = caja(partes[a]), y = caja(partes[b]);
          return !(a.startsWith('palabra') && b.startsWith('palabra')) && Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1;
        }).map((b) => `${a} con ${b}`));
      });
      assert.deepEqual(choques, [], `${lang} a ${width}×${height}`);
    }
  }
});

prueba('portada móvil: «quinceañera» se lee entera por encima de la falda, con y sin las barras del navegador', async ({ p, ir }) => {
  for (const [width, height] of [[390, 664], [360, 640], [430, 740], [412, 785], [390, 844], [820, 1180]]) {
    await p.setViewportSize({ width, height });
    await ir('/es');
    const { palabra, marco } = await p.evaluate(() => {
      const r = (x) => { const { left, right, top, bottom } = x.getBoundingClientRect(); return { left, right, top, bottom, alto: bottom - top }; };
      return { palabra: r(document.querySelector('h1 [aria-hidden=true]').parentElement), marco: r(document.querySelector('[data-frente]').closest('div')) };
    });
    assert.ok(palabra.left >= -1 && palabra.right <= width + 1, `${width}×${height}: la palabra cabe a lo ancho`);
    assert.ok(palabra.bottom <= marco.top + marco.alto * 0.37, `${width}×${height}: la falda no tapa la palabra (${Math.round(palabra.bottom)} frente a ${Math.round(marco.top + marco.alto * 0.37)})`);
  }
}, { movil: true });

prueba('portada: cambiar tela e hilo redibuja el vestido y viaja al atelier', async ({ p, ir }) => {
  await ir('/es');
  const s = p.getByRole('region', { name: 'Cámbiale el color aquí mismo' });
  await s.scrollIntoViewIfNeeded();
  const visible = '[aria-labelledby=prueba] canvas[style*="visible"]';
  await expect(p.locator(visible).first()).toBeAttached();
  await p.waitForTimeout(700);
  const antes = await huella(p, '[aria-labelledby=prueba] [role=img]:has(canvas) canvas');
  await s.getByRole('radio', { name: 'Vino' }).click();
  await expect(s.getByRole('img')).toHaveAccessibleName(/en vino/);
  await s.getByRole('radio', { name: 'Oro', exact: true }).click();
  await p.waitForTimeout(900);
  assert.notEqual(await huella(p, '[aria-labelledby=prueba] [role=img]:has(canvas) canvas'), antes);
  await s.getByRole('radio', { name: 'Vino' }).focus();
  await p.keyboard.press('ArrowRight');
  await expect(s.getByRole('radio', { name: 'Azul noche' })).toBeFocused();
  await expect(s.getByRole('radio', { name: 'Azul noche' })).toBeChecked();
  await s.getByRole('link', { name: 'Abrir el atelier' }).click();
  await expect(p).toHaveURL(/\/es\/atelier\?.*cf=noche.*cb=oro/);
});

prueba('portada: el perchero se recorre y abre la ficha', async ({ p, ir }) => {
  await ir('/es');
  const r = p.getByRole('region', { name: 'Doce vestidos en el perchero' }).last();
  await r.scrollIntoViewIfNeeded();
  await p.getByRole('button', { name: 'Siguiente' }).first().click();
  await expect.poll(() => r.evaluate((x) => x.scrollLeft)).toBeGreaterThan(300);
  await r.getByRole('link', { name: 'Castilla' }).last().click();
  await expect(p).toHaveURL(/\/es\/vestidos\/castilla$/);
  await expect(p.getByRole('heading', { level: 1, name: 'Rosa de Castilla' })).toBeVisible();
});

/* --- Catálogo --- */
prueba('portátil y tableta acostada: la primera vista enseña cuatro vestidos y, en la ficha, el botón de la bolsa', async ({ p, ir }) => {
  for (const [w, h] of [[1440, 774], [1366, 657], [1280, 720], [1024, 768]]) {
    await p.setViewportSize({ width: w, height: h });
    await ir('/es/vestidos');
    const asoman = await p.locator('main article').evaluateAll((l) => l.filter((x) => innerHeight - x.getBoundingClientRect().top >= 150).length);
    assert.ok(asoman >= 4, `${w}×${h}: al entrar en el catálogo se ven ${asoman} vestidos`);
    for (const v of ['laurel', 'castilla']) {
      await ir(`/es/vestidos/${v}`);
      const b = await p.getByRole('button', { name: 'Añadir a la bolsa' }).boundingBox();
      assert.ok(b.y + b.height <= h, `${w}×${h}: el botón de la bolsa de ${v} acaba en ${Math.round(b.y + b.height)}`);
    }
  }
});

prueba('catálogo móvil con el teléfono acostado: cada vestido cabe entero en la pantalla', async ({ p, ir }) => {
  for (const [w, h] of [[844, 390], [932, 430], [667, 375], [568, 320]]) {
    await p.setViewportSize({ width: w, height: h });
    await ir('/es/vestidos');
    const { altos, tope } = await p.evaluate(() => ({
      altos: [...document.querySelectorAll('main article a > div')].map((x) => x.getBoundingClientRect().height),
      tope: innerHeight - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 72,
    }));
    assert.ok(altos.length >= 12 && Math.max(...altos) <= tope, `${w}×${h}: la fotografía más alta mide ${Math.round(Math.max(...altos))} de ${Math.round(tope)}`);
    await expect(p.getByRole('button', { name: /^Filtros/ })).toBeInViewport();
  }
}, { movil: true });

const cuenta = (p) => p.getByRole('status').filter({ hasText: /vestido/ });
prueba('catálogo: color, talla y estilo se combinan y quedan en la dirección', async ({ p, ir }) => {
  await ir('/es/vestidos');
  await expect(cuenta(p)).toHaveText('12 vestidos');
  await p.getByRole('button', { name: 'Negro', exact: true }).click();
  await expect(cuenta(p)).toHaveText('3 vestidos');
  await p.getByRole('button', { name: 'Satén liso' }).click();
  assert.ok(await p.waitForFunction(() => document.getAnimations().some((a) => a.effect?.pseudoElement?.includes('view-transition')), null, { timeout: 2000 }), 'la cuadrícula se reacomoda con animación');
  await expect(cuenta(p)).toHaveText('2 vestidos');
  await expect(p).toHaveURL(/color=negro&estilo=satin/);
  await p.getByRole('group', { name: 'Talla (EE. UU.)' }).getByRole('button', { name: '10', exact: true }).click();
  await expect(p).toHaveURL(/talla=10/);
  await p.reload();
  await expect(p.getByRole('button', { name: 'Negro', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(p.getByRole('button', { name: 'Satén liso' })).toHaveAttribute('aria-pressed', 'true');
  await p.getByRole('button', { name: 'Quitar filtros' }).first().click();
  await expect(cuenta(p)).toHaveText('12 vestidos');
  assert.equal(new URL(p.url()).search, '');
});

prueba('catálogo: sin resultados ofrece salida y el orden por precio funciona', async ({ p, ir }) => {
  await ir('/es/vestidos?color=fucsia&estilo=charro');
  await expect(p.getByRole('heading', { name: 'Ningún vestido reúne esos filtros' })).toBeVisible();
  await p.getByRole('button', { name: 'Quitar filtros' }).last().click();
  await expect(cuenta(p)).toHaveText('12 vestidos');
  await p.getByLabel('Ordenar').selectOption('menor');
  await expect(p).toHaveURL(/orden=menor/);
  const precios = async () => (await p.locator('main li').filter({ has: p.locator('h2, h3') }).allInnerTexts()).map((t) => Number(t.match(/\$([\d,]+)/)?.[1].replace(',', ''))).filter(Boolean);
  await expect.poll(async () => (await precios())[0]).toBe(1420);
  const l = await precios();
  assert.deepEqual(l, [...l].sort((a, b) => a - b));
});

prueba('catálogo móvil: el botón de filtros y los avisos quedan centrados', async ({ p, ir }) => {
  await ir('/es/vestidos');
  const centrado = async (l) => {
    await expect(l).toBeVisible();
    await expect.poll(() => l.evaluate((x) => { const r = x.getBoundingClientRect(); return Math.round(Math.abs((r.left + r.right) / 2 - document.documentElement.clientWidth / 2)); })).toBeLessThanOrEqual(1);
  };
  await centrado(p.getByRole('button', { name: /^Filtros/ }));
  await p.getByRole('button', { name: 'Guardar en favoritos: Azahar' }).tap();
  const aviso = p.locator('[popover]:popover-open');
  await centrado(aviso);
  await expect.poll(async () => {
    const [a, b] = [await aviso.boundingBox(), await p.getByRole('button', { name: /^Filtros/ }).boundingBox()];
    return a.y + a.height < b.y;
  }, 'el aviso no tapa el botón de filtros').toBe(true);
}, { movil: true });

prueba('catálogo móvil: precio y colores caben en cada ficha sin tocar la vecina', async ({ p, ir }) => {
  for (const [ancho, idioma] of [[320, 'es'], [390, 'es'], [390, 'en'], [430, 'en']]) {
    await p.setViewportSize({ width: ancho, height: 844 });
    await ir(`/${idioma}/vestidos`);
    const malas = await p.locator('main article').evaluateAll((fichas) => fichas.flatMap((f) => {
      const caja = f.getBoundingClientRect();
      const colores = f.querySelector('[role=group]');
      const nota = colores.previousElementSibling.lastElementChild;
      const fuera = [...colores.querySelectorAll('button')].some((b) => { const r = b.getBoundingClientRect(); return r.left < caja.left - 8.5 || r.right > caja.right + 8.5; });
      const partida = nota.getClientRects().length > 1 || nota.getBoundingClientRect().height > parseFloat(getComputedStyle(nota).fontSize) * 2;
      return fuera || partida ? [`${f.querySelector('h3').textContent}: ${fuera ? 'colores fuera' : 'nota partida'}`] : [];
    }));
    assert.deepEqual(malas, [], `${ancho} px, ${idioma}`);
  }
}, { movil: true });

prueba('catálogo móvil: los filtros se abren en un panel', async ({ p, ir }) => {
  await ir('/es/vestidos');
  await p.getByRole('button', { name: /^Filtros/ }).tap();
  const d = p.getByRole('dialog', { name: 'Filtros' });
  await expect(d).toBeVisible();
  await d.getByRole('button', { name: 'Esmeralda' }).tap();
  await expect(d.getByRole('button', { name: 'Ver 3 vestidos' })).toBeVisible();
  await d.getByRole('button', { name: 'Ver 3 vestidos' }).tap();
  await expect(d).toBeHidden();
  await expect(p.getByRole('button', { name: 'Filtros (1)' })).toBeVisible();
}, { movil: true });

/* --- Ficha --- */
prueba('ficha: galería, visor con zoom y teclado', async ({ p, ir }) => {
  await ir('/es/vestidos/azahar');
  await p.getByRole('button', { name: 'De espaldas', exact: true }).click();
  await expect(p.getByRole('button', { name: 'De espaldas', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await p.getByRole('button', { name: 'Ampliar fotografía: de espaldas' }).click();
  const d = p.getByRole('dialog', { name: 'Azahar, de espaldas' });
  await expect(d).toBeVisible();
  await expect(d.getByText('3 de 5')).toBeVisible();
  const hoja = () => d.getByRole('img').first().evaluate((i) => new DOMMatrix(getComputedStyle(i.closest('[style*="--r"]')).transform).a);
  await p.keyboard.press('+');
  await expect.poll(hoja).toBeGreaterThan(1.3);
  await d.getByRole('button', { name: 'Ampliar fotografía' }).click();
  await expect.poll(hoja).toBe(1);
  await p.keyboard.press('ArrowRight');
  await expect(p.getByRole('dialog', { name: 'Azahar, corpiño' })).toBeVisible();
  await p.keyboard.press('Escape');
  await expect(p.getByRole('dialog')).toBeHidden();
  await expect(p.getByRole('button', { name: 'Corpiño', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

prueba('ficha: el vestido entero en la primera vista y la lupa sobre el punto exacto', async ({ p, ir }) => {
  const foto = p.getByRole('region', { name: 'Fotografías de Granada' });
  const mide = () => foto.evaluate((g) => {
    const img = [...g.querySelectorAll('img')].at(-1), caja = img.getBoundingClientRect();
    const alto = Math.max(caja.width / 0.75, caja.height), arriba = (alto - caja.height) * 0.8;
    return { fin: caja.bottom, x: caja.left, y: caja.top, w: caja.width, h: caja.height, alto, arriba, desde: arriba / alto, hasta: (arriba + caja.height) / alto };
  });
  await ir('/es/vestidos/granada');
  for (const [width, height] of [[1024, 768], [1280, 720], [1440, 900], [1920, 970], [2560, 1300]]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(150);
    const m = await mide();
    assert.ok(m.fin <= height, `a ${width}×${height} la foto termina en ${Math.round(m.fin)}`);
    assert.ok(m.desde <= 0.17 && m.hasta >= 0.95, `a ${width}×${height} se ve del ${m.desde.toFixed(2)} al ${m.hasta.toFixed(2)}`);
    for (const [fx, fy] of [[0.3, 0.2], [0.6, 0.9]]) {
      await p.mouse.move(m.x + m.w * fx, m.y + m.h * fy);
      const l = await foto.locator('[aria-hidden="true"]').last().evaluate((x) => { const c = getComputedStyle(x); return [parseFloat(c.backgroundPositionY), parseFloat(c.backgroundSize.split(' ')[1])]; });
      const visto = (100 - l[0]) / l[1], real = (m.h * fy + m.arriba) / m.alto;
      assert.ok(Math.abs(visto - real) < 0.004, `lupa a ${width}×${height}: muestra ${visto.toFixed(3)} y está sobre ${real.toFixed(3)}`);
    }
  }
});

for (const movil of [false, true]) {
  prueba(`ficha ${movil ? 'móvil' : 'escritorio'}: el recorrido enseña la parte que se lee, también a saltos`, async ({ p, ir }) => {
    await ir('/es/vestidos/laurel');
    const zona = p.getByRole('region', { name: 'Recorrido por el vestido' });
    const { inicio, fin, alto } = await zona.evaluate((z) => { const r = z.getBoundingClientRect(); return { inicio: r.top + scrollY, fin: r.bottom + scrollY, alto: innerHeight }; });
    const mide = () => zona.evaluate((z) => {
      const caja = z.querySelector('ol').previousElementSibling.getBoundingClientRect(), pasos = [...z.querySelectorAll('li')].map((l) => l.getBoundingClientRect());
      return { vista: /, (.+?)\. /.exec(z.querySelector('img:not([alt=""])').alt)[1], foto: [caja.top, caja.bottom], pasos: pasos.map((r) => [r.top, r.bottom]) };
    });
    const partes = ['de perfil', 'corpiño', 'de espaldas', 'bajo'], vistas = new Set(), { pasos: [[arriba, abajo]] } = await mide();
    const linea = movil ? alto - (abajo - arriba) / 2 : alto * 0.54;
    // Saltos de media pantalla: entre uno y otro, un texto entero puede pasar por la línea de lectura sin detenerse.
    for (let y = inicio; y < fin - alto * 0.4; y += alto * 0.31) {
      await p.evaluate((n) => scrollTo({ top: n, behavior: 'instant' }), y);
      await p.waitForTimeout(120);
      const { pasos, foto } = await mide();
      const espera = partes[Math.max(0, pasos.findLastIndex(([y0]) => y0 < linea))];
      await expect.poll(async () => (await mide()).vista, { message: `a ${Math.round(y)} px` }).toBe(espera);
      vistas.add(espera);
      if (movil) for (const [y0, y1] of pasos) assert.ok(y0 >= foto[1] - 1.5 || y1 <= foto[0], `un texto tapa la fotografía a ${Math.round(y)} px`);
    }
    assert.equal(vistas.size, 4);
    if (movil) {
      // Al soltarse, el último texto ya ha llegado a su sitio y cubre a los demás.
      const { pasos } = await mide();
      assert.ok(pasos.every(([y0]) => Math.abs(y0 - pasos[3][0]) < 1.5), JSON.stringify(pasos));
    }
  }, { movil });
}

prueba('ficha móvil: pellizco para acercar y deslizar para pasar de foto', async ({ p, contexto, ir }) => {
  await ir('/es/vestidos/azahar');
  await p.getByRole('button', { name: /^Ampliar fotografía/ }).tap();
  const d = p.getByRole('dialog', { name: 'Azahar, de frente' });
  await expect(d).toBeVisible();
  await p.waitForTimeout(500);
  const c = await contexto.newCDPSession(p);
  const toque = (type, puntos) => c.send('Input.dispatchTouchEvent', { type, touchPoints: puntos.map(([x, y], id) => ({ x, y, id })) });
  await toque('touchStart', [[170, 380], [220, 420]]);
  for (let i = 1; i <= 8; i++) await toque('touchMove', [[170 - i * 9, 380 - i * 9], [220 + i * 9, 420 + i * 9]]);
  await toque('touchEnd', []);
  const k = () => d.getByRole('img').first().evaluate((i) => new DOMMatrix(getComputedStyle(i.closest('[style*="--r"]')).transform).a);
  await expect.poll(k).toBeGreaterThan(2);
  await d.getByRole('button', { name: 'Ampliar fotografía' }).tap();
  await expect.poll(k).toBe(1);
  await toque('touchStart', [[300, 400]]);
  for (let i = 1; i <= 8; i++) await toque('touchMove', [[300 - i * 25, 400]]);
  await toque('touchEnd', []);
  await expect(p.getByRole('dialog', { name: 'Azahar, de perfil' })).toBeVisible();
}, { movil: true });

prueba('ficha: pide talla, avisa de la agotada y añade a la bolsa', async ({ p, ir, demo }) => {
  await ir('/es/vestidos/azahar');
  // El botón cuenta lo que ha pasado; el aviso solo se lee en voz alta.
  await p.getByRole('button', { name: 'Guardar en favoritos: Azahar' }).click();
  await expect(p.getByRole('button', { name: 'Quitar de favoritos: Azahar' })).toHaveText('Guardado en favoritos');
  await expect(p.getByRole('status').filter({ hasText: 'Azahar. Guardado en favoritos' })).toHaveCount(1);
  await expect(p.locator('[popover]:popover-open')).toHaveCount(0);
  await p.getByRole('button', { name: 'Añadir a la bolsa' }).click();
  await expect(p.getByRole('alert').filter({ hasText: 'Elige una talla' })).toBeVisible();
  const cinta = p.getByRole('radiogroup', { name: 'Talla (EE. UU.)' });
  await expect(cinta.getByRole('radio', { name: '4, Agotada' })).toHaveAttribute('aria-disabled', 'true');
  await cinta.getByRole('radio', { name: '4, Agotada' }).click({ force: true });
  await expect(cinta.getByRole('radio', { checked: true })).toHaveCount(0);
  await cinta.getByRole('radio', { name: '10', exact: true }).click();
  await p.getByRole('radio', { name: 'Rosa' }).click();
  await expect(p).toHaveURL(/color=rosa/);
  await expect(p.getByText('En este color solo hay vista de frente.')).toBeVisible();
  await p.getByRole('button', { name: 'Añadir a la bolsa' }).click();
  const b = p.getByRole('dialog', { name: 'Bolsa' });
  await expect(b).toBeVisible();
  await expect(b.getByText('Rosa, talla 10')).toBeVisible();
  await b.getByRole('button', { name: 'Añadir uno: Azahar' }).click();
  await expect(b.getByText('$3,360').first()).toBeVisible();
  await p.keyboard.press('Escape');
  await p.reload();
  await expect(p.getByRole('button', { name: 'Bolsa: 2' })).toBeVisible();
  assert.equal((await demo()).bolsa[0].cantidad, 2);
});

prueba('tallas: con ratón la cinta se ve entera, de la 0 a la 24', async ({ p, ir }) => {
  for (const w of [1024, 1280, 1440]) {
    await p.setViewportSize({ width: w, height: 900 });
    for (const r of ['/es/vestidos', '/es/vestidos/laurel', '/es/atelier']) {
      await ir(r);
      const [caja, ultima] = await p.locator('[data-talla="24"]:visible').evaluate((x) => [x.parentElement.parentElement.getBoundingClientRect().right, x.getBoundingClientRect().right]);
      assert.ok(ultima <= caja + 1, `${r} a ${w}px corta la talla 24 por ${Math.round(ultima - caja)}px`);
    }
  }
});

prueba('ficha: la guía sugiere talla en pulgadas y en centímetros', async ({ p, ir }) => {
  await ir('/es/vestidos/candela');
  await p.getByRole('button', { name: 'Guía de tallas' }).click();
  const d = p.getByRole('dialog', { name: 'Encuentra tu talla' });
  await d.getByLabel('Busto').fill('36.5');
  await d.getByLabel('Cintura').fill('28');
  await expect(d.getByRole('status')).toContainText('Escribe las tres medidas');
  await d.getByLabel('Cadera').fill('39');
  await expect(d.getByRole('status')).toContainText('Talla sugerida: 8');
  await d.getByRole('button', { name: 'Centímetros' }).click();
  await expect(d.getByLabel('Busto')).toHaveValue('92.7');
  await expect(d.getByRole('status')).toContainText('Talla sugerida: 8');
  await d.getByRole('button', { name: 'Usar la talla 8' }).click();
  await expect(d).toBeHidden();
  await expect(p.getByRole('radio', { name: '8', exact: true })).toBeChecked();
});

/* --- Favoritos y bolsa --- */
prueba('favoritos: guarda, quita, deshace y lleva a la cita', async ({ p, ir }) => {
  await ir('/es/vestidos');
  await p.getByRole('button', { name: 'Guardar en favoritos: Nácar' }).click();
  await p.getByRole('button', { name: 'Guardar en favoritos: Laurel' }).click();
  await p.getByRole('link', { name: 'Favoritos: 2' }).click();
  await expect(p.getByRole('heading', { level: 1, name: 'Favoritos' })).toBeVisible();
  await p.getByRole('button', { name: 'Quitar de favoritos: Nácar' }).click();
  await expect(p.getByRole('link', { name: 'Nácar' })).toHaveCount(0);
  await p.getByRole('button', { name: 'Deshacer' }).click();
  await expect(p.getByRole('link', { name: 'Nácar' }).first()).toBeVisible();
  await p.getByRole('link', { name: 'Reservar cita con estos vestidos' }).click();
  await expect(p).toHaveURL(/\/es\/citas\?motivo=prueba&vestido=/);
});

prueba('bolsa: cambia cantidades, quita y deshace', async ({ p, ir }) => {
  await ir('/es/bolsa');
  await expect(p.getByRole('heading', { level: 1, name: 'Bolsa' })).toBeVisible();
  const mas = p.getByRole('button', { name: 'Añadir uno: Granada' });
  for (let i = 0; i < 4; i++) await mas.click();
  await expect(mas).toBeDisabled();
  await expect(p.getByText('$10,900').first()).toBeVisible();
  await p.getByRole('button', { name: 'Quitar: Granada' }).click();
  await expect(p.getByRole('heading', { name: 'La bolsa está vacía' })).toBeVisible();
  await p.getByRole('button', { name: 'Deshacer' }).click();
  await expect(p.getByText('$10,900').first()).toBeVisible();
}, { inicio: { bolsa: [VESTIDO()] } });

/* --- Pago simulado --- */
prueba('pago: recorre los tres pasos, no cobra y deja el pedido en el panel', async ({ p, ir, demo }) => {
  await ir('/es/checkout');
  await p.getByRole('button', { name: 'Continuar' }).first().click();
  await expect(p.getByRole('alert').filter({ hasText: 'Escribe un nombre.' })).toBeVisible();
  await expect(p.getByLabel('Nombre')).toBeFocused();
  await p.getByLabel('Nombre').fill('Prueba');
  await p.getByLabel('Correo').fill('sin-arroba');
  await p.keyboard.press('Enter');
  await expect(p.getByText('Escribe un correo con el formato')).toBeVisible();
  await p.getByRole('button', { name: 'Usar datos de ejemplo' }).click();
  await p.getByRole('button', { name: 'Continuar' }).first().click();
  await expect(p.getByRole('heading', { name: /^Entrega/ })).toBeFocused();
  await p.getByText('Envío a domicilio').first().click();
  const resumen = p.getByRole('complementary', { name: 'Resumen' });
  await expect(resumen).toContainText('$2,225');
  await p.getByRole('button', { name: 'Continuar' }).last().click();
  assert.equal(await p.locator('main input:not([type=radio])').evaluateAll((l) => l.filter((x) => /card|cvc|tarjeta/i.test(x.id + x.name + x.autocomplete)).length), 0, 'no debe haber campos de tarjeta');
  await p.getByText('Apartar con 30%').click();
  await expect(resumen).toContainText('$668');
  await p.getByRole('button', { name: 'Completar compra de demostración' }).click();
  await expect(p.getByRole('heading', { level: 1, name: 'Compra de demostración completada' })).toBeVisible({ timeout: 8000 });
  await expect(p.getByText('No se hizo ningún cobro')).toBeVisible();
  const d = await demo();
  assert.equal(d.bolsa.length, 0);
  assert.equal(d.pedidos[0].total, 2225);
  await p.getByRole('link', { name: 'Verlo en el panel' }).click();
  await expect(p.getByRole('button', { name: d.pedidos[0].id })).toBeVisible();
  await expect(p.getByText('De esta demo')).toBeVisible();
}, { inicio: { bolsa: [VESTIDO()] } });

prueba('pago móvil: con datos de ejemplo y sin bolsa', async ({ p, ir }) => {
  await ir('/es/checkout');
  await p.getByRole('button', { name: 'Usar datos de ejemplo' }).tap();
  await p.getByRole('button', { name: 'Continuar' }).first().tap();
  // Al avanzar, el primer paso queda entero bajo la franja o la cabecera, sin cortar.
  const entero = () => p.locator('main section h2').first().evaluate((h) => {
    const { left, top } = h.getBoundingClientRect();
    return h.contains(document.elementFromPoint(left + 8, top + 4));
  });
  await expect.poll(entero).toBe(true);
  await p.getByRole('button', { name: 'Continuar' }).last().tap();
  await expect.poll(entero).toBe(true);
  await p.getByRole('button', { name: 'Completar compra de demostración' }).tap();
  await expect(p.getByRole('heading', { level: 1, name: 'Compra de demostración completada' })).toBeVisible({ timeout: 8000 });
  await ir('/es/checkout');
  await expect(p.getByRole('heading', { level: 1, name: 'No hay nada por pagar' })).toBeVisible();
}, { movil: true, inicio: { bolsa: [VESTIDO({ cantidad: 2 })] } });

prueba('pago móvil: con muchas prendas el resumen se pliega y los datos quedan cerca', async ({ p, ir }) => {
  await ir('/es/checkout');
  const lineas = p.getByRole('complementary', { name: 'Resumen' }).getByRole('listitem');
  await expect(lineas.filter({ visible: true })).toHaveCount(2);
  await p.getByRole('button', { name: 'Ver los 5 artículos' }).tap();
  await expect(lineas.filter({ visible: true })).toHaveCount(5);
  await p.getByRole('button', { name: 'Ver menos' }).tap();
  await expect(lineas.filter({ visible: true })).toHaveCount(2);
  await p.setViewportSize({ width: 1280, height: 800 });
  await expect(lineas.filter({ visible: true })).toHaveCount(5);
}, { movil: true, inicio: { bolsa: [8, 10, 12, 14, 16].map((talla) => VESTIDO({ id: `A-${talla}`, talla })) } });
