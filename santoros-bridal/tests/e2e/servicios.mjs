import { readFileSync } from 'node:fs';
import { assert, distancia, expect, prueba } from './marco.mjs';

/* --- Atelier --- */
/** Color medio de la falda en el lienzo que está delante. */
const falda = (p) => p.locator('main [role=img]').first().evaluate((caja) => {
  const c = [...caja.querySelectorAll('canvas')].filter((x) => x.style.visibility === 'visible').sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex))[0];
  const d = c.getContext('2d').getImageData(Math.round(c.width * 0.42), Math.round(c.height * 0.55), Math.round(c.width * 0.16), Math.round(c.height * 0.12)).data;
  let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = d.length / 4; return [r / n, g / n, b / n].map(Math.round);
});
const quieto = async (p) => { await expect(p.locator('main [data-estado=listo]').first()).toBeVisible({ timeout: 20000 }); await p.waitForTimeout(750); };

prueba('atelier: cada pieza cambia el vestido, el precio y la dirección', async ({ p, ir }) => {
  await ir('/es/atelier');
  await quieto(p);
  const precio = async () => Number((await p.locator('main footer').innerText()).match(/\$([\d,]+)/)[1].replace(',', ''));
  const p0 = await precio();
  await p.getByRole('radio', { name: 'Vino' }).click();
  await quieto(p);
  const [r, g, b] = await falda(p);
  assert.ok(r > g * 1.8 && r > b * 1.5, `vino se ve ${r},${g},${b}`);
  await p.getByRole('radio', { name: 'Esmeralda' }).click();
  await quieto(p);
  const v = await falda(p);
  assert.ok(v[1] > v[0] * 1.3, `esmeralda se ve ${v}`);
  await p.getByRole('radio', { name: 'Greca charra' }).click();
  await p.getByRole('radio', { name: 'Oro', exact: true }).click();
  await p.getByRole('checkbox', { name: /Capa de tul/ }).click();
  assert.equal(await precio(), p0 + (320 - 260) + 240);
  await expect(p).toHaveURL(/cf=esmeralda.*b=roleos.*cb=oro.*capa=1/);
  await expect(p.getByRole('img', { name: /esmeralda.*greca charra en oro.*capa de tul/ })).toBeVisible();
  await p.getByRole('button', { name: 'Deshacer' }).click();
  await expect(p.getByRole('checkbox', { name: /Capa de tul/ })).not.toBeChecked();
  await p.getByRole('checkbox', { name: /Moño en la espalda/ }).click();
  await expect(p.getByRole('button', { name: 'Espalda' })).toHaveAttribute('aria-pressed', 'true');
});

prueba('atelier: corpiño de otro color, volantes y sorpresa', async ({ p, ir }) => {
  await ir('/es/atelier');
  await quieto(p);
  await p.getByRole('checkbox', { name: 'Mismo color en todo el vestido' }).click();
  await p.getByRole('radiogroup', { name: /Color del corpiño/ }).getByRole('radio', { name: 'Negro' }).click();
  await expect(p).toHaveURL(/cf=champan&cc=negro/);
  await p.getByRole('radio', { name: 'Volantes' }).click();
  await expect(p.getByText('Con volantes, el hilo se aplica al ribete')).toBeVisible();
  for (let i = 0; i < 4; i++) { await p.getByRole('button', { name: 'Sorpréndeme' }).click(); await quieto(p); }
  await expect(p.locator('main [data-estado=error]')).toHaveCount(0);
});

prueba('atelier: al cambiar de vestido no queda rastro del anterior', async ({ p, ir }) => {
  // Los bordes del lienzo se funden con la pared: por ahí asomaba la capa del diseño previo.
  const foto = async () => {
    const c = await p.locator('main [role=img]').first().boundingBox();
    return (await p.screenshot({ clip: { x: c.x, y: c.y + c.height * 0.12, width: c.width, height: c.height * 0.7 } })).toString('base64');
  };
  await ir('/es/atelier?f=volantes&cf=lavanda&cc=lavanda&capa=1');
  await quieto(p);
  for (const n of ['Línea A', 'Esmeralda']) await p.getByRole('radio', { name: n }).click();
  await p.getByRole('checkbox', { name: /Capa de tul/ }).click();
  await quieto(p);
  await p.mouse.move(5, 5);
  const cambiado = await foto();
  await p.reload();
  await quieto(p);
  const deCero = await foto(), { mayor: d } = await distancia(p, cambiado, deCero);
  assert.ok(d <= 6, `tras cambiar de vestido, la imagen difiere hasta ${d} de abrir ese diseño de cero`);
});

prueba('atelier: guarda, copia, descarga y lleva a la bolsa con su imagen', async ({ p, ir, demo }) => {
  await ir('/es/atelier?f=saten&e=recto&m=caidas&cf=negro&cc=negro&b=roleos&cb=oro');
  await quieto(p);
  await p.getByRole('button', { name: 'Guardar diseño' }).click();
  await expect(p.getByText('Diseño guardado en favoritos').first()).toBeVisible();
  await p.getByRole('button', { name: 'Copiar enlace' }).click();
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /\/es\/atelier\?f=saten&e=recto.*b=roleos/);
  const [archivo] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: 'Descargar imagen' }).click()]);
  assert.equal(archivo.suggestedFilename(), 'santoros-diseno-de-muestra.jpg');
  const jpg = readFileSync(await archivo.path());
  assert.ok(jpg.length > 20000 && jpg[0] === 0xff && jpg[1] === 0xd8);
  await p.getByRole('button', { name: 'Añadir a la bolsa' }).click();
  const b = p.getByRole('dialog', { name: 'Bolsa' });
  await expect(b.getByRole('heading', { name: 'Diseño propio' })).toBeVisible();
  const d = await demo();
  assert.match(d.bolsa[0].miniatura, /^data:image\/webp/);
  assert.equal(d.disenos.length, 1);
  await p.keyboard.press('Escape');
  await ir('/es/favoritos');
  await p.getByRole('link', { name: 'Abrir en el atelier' }).click();
  await expect(p).toHaveURL(/f=saten&e=recto/);
});

prueba('atelier móvil: los pasos se cambian con un toque', async ({ p, ir }) => {
  await ir('/es/atelier');
  await quieto(p);
  await p.getByRole('button', { name: 'Color', exact: true }).tap();
  await p.getByRole('radio', { name: 'Fucsia' }).tap();
  await quieto(p);
  const [r, g] = await falda(p);
  assert.ok(r > g * 1.6);
  await p.getByRole('button', { name: 'Detalles' }).tap();
  await p.getByRole('checkbox', { name: /Cinturón/ }).tap();
  await expect(p).toHaveURL(/cinturon=1/);
}, { movil: true });

prueba('atelier móvil: vestido y opciones caben juntos en la primera vista, también con las barras del navegador', async ({ p, ir }) => {
  for (const [width, height] of [[390, 664], [360, 640], [405, 720], [430, 740]]) {
    await p.setViewportSize({ width, height });
    await ir('/es/atelier');
    for (const n of ['Princesa de tul', 'Línea A']) await expect(p.getByRole('radio', { name: n })).toBeInViewport({ ratio: 0.7 });
    const v = await p.locator('main [role=img]').first().boundingBox();
    assert.ok(v.y >= 0 && v.height >= height * 0.5, `${width}×${height}: el vestido sigue siendo el protagonista`);
  }
}, { movil: true });

prueba('atelier con el teléfono acostado: el vestido entero junto a las opciones, sin que nada las tape', async ({ p, ir }) => {
  for (const [width, height] of [[740, 360], [844, 390], [915, 412], [932, 430], [956, 440]]) {
    await p.setViewportSize({ width, height });
    await ir('/es/atelier');
    await quieto(p);
    const opcion = p.getByRole('radio', { name: 'Volantes' }).or(p.getByRole('button', { name: 'Volantes' })).first();
    await expect(opcion).toBeInViewport({ ratio: 0.65 });
    const libre = await opcion.evaluate((x) => { const r = x.getBoundingClientRect(); const e = document.elementFromPoint((r.left + r.right) / 2, r.top + r.height * 0.4); return x.contains(e); });
    assert.ok(libre, `${width}×${height}: algo tapa las opciones`);
    const v = await p.locator('main [role=img]').first().boundingBox();
    assert.ok(v.y >= -1 && v.y + v.height <= height + 1, `${width}×${height}: el vestido cabe entero (${Math.round(v.y)} a ${Math.round(v.y + v.height)})`);
  }
}, { movil: true });

/* --- Citas --- */
prueba('citas: guía lo que falta, reserva y la hora deja de estar libre', async ({ p, ir, demo }) => {
  await ir('/es/citas?vestido=granada');
  await expect(p.getByLabel('Vestido que quieres ver')).toHaveValue('granada');
  const confirmar = p.getByRole('button', { name: 'Confirmar cita de demostración' });
  await confirmar.click();
  await expect(p.getByRole('alert').filter({ hasText: 'Elige un día' })).toBeVisible();
  await p.getByRole('button', { name: 'Mes siguiente' }).click();
  const dia = p.locator('[data-dia]:not(:disabled)').nth(3);
  const k = await dia.getAttribute('data-dia');
  await dia.click();
  await confirmar.click();
  await expect(p.getByRole('alert').filter({ hasText: 'Elige una hora' })).toBeVisible();
  const hora = p.locator('#cita-hora label:not([data-no])').first(), texto = (await hora.innerText()).trim();
  await hora.click();
  await confirmar.click();
  await expect(p.getByRole('alert').filter({ hasText: 'Escribe un nombre' })).toBeVisible();
  await expect(p.getByLabel('Nombre')).toBeFocused();
  await p.getByRole('button', { name: 'Usar datos de ejemplo' }).click();
  await confirmar.click();
  await expect(p.getByRole('heading', { level: 1, name: 'Cita de demostración guardada' })).toBeFocused();
  await expect(p.getByText('La tienda no la recibió')).toBeVisible();
  const c = (await demo()).citas[0];
  assert.deepEqual([c.fecha, c.vestido, c.motivo, c.estado], [k, 'granada', 'prueba', 'pendiente']);
  assert.ok(!JSON.stringify(c).includes('555'), 'el teléfono completo no se guarda');
  await p.getByRole('button', { name: 'Reservar otra' }).click();
  await p.getByRole('button', { name: 'Mes siguiente' }).click();
  await p.locator(`[data-dia='${k}']`).click();
  await expect(p.locator('#cita-hora label').filter({ hasText: texto })).toHaveAttribute('data-no', 'true');
  await p.getByRole('button', { name: /^Cancelar cita/ }).click();
  await expect(p.locator('#cita-hora label').filter({ hasText: texto })).not.toHaveAttribute('data-no', 'true');
  await p.getByRole('button', { name: 'Deshacer' }).click();
  await expect(p.getByRole('heading', { name: 'Citas en este navegador' })).toBeVisible();
});

prueba('citas: el calendario se recorre con las flechas', async ({ p, ir }) => {
  await ir('/es/citas');
  await p.getByRole('button', { name: 'Mes siguiente' }).click();
  const primero = p.locator('[data-dia][tabindex="0"]');
  await primero.focus();
  const k = await primero.getAttribute('data-dia');
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(80);
  const k2 = await p.evaluate(() => document.activeElement.dataset.dia);
  assert.ok(k2 > k, `${k} -> ${k2}`);
  for (let i = 0; i < 5; i++) { await p.keyboard.press('ArrowDown'); await p.waitForTimeout(80); }
  const k3 = await p.evaluate(() => document.activeElement.dataset.dia);
  assert.notEqual(k3.slice(5, 7), k.slice(5, 7), 'debió pasar de mes');
  await p.keyboard.press('Enter');
  await expect(p.locator(`[data-dia='${k3}']`)).toHaveAttribute('aria-pressed', 'true');
});

prueba('citas móvil: se completa con el pulgar', async ({ p, ir }) => {
  await ir('/es/citas');
  await p.getByRole('button', { name: 'Mes siguiente' }).tap();
  await p.locator('[data-dia]:not(:disabled)').nth(6).tap();
  await p.locator('#cita-hora label:not([data-no])').first().tap();
  await p.getByText('Planear el evento').first().tap();
  await p.getByRole('button', { name: 'Usar datos de ejemplo' }).tap();
  // Las notas crecen con lo escrito, sin desplazarse por dentro.
  const notas = p.getByLabel('Notas (opcional)');
  await notas.fill('Vamos la quinceañera, su mamá y dos madrinas. Queremos ver vestidos rosas con mangas globo y la tiara a juego.');
  assert.ok(await notas.evaluate((x) => x.scrollHeight <= x.clientHeight + 1 && x.clientHeight > 60), 'las notas se leen enteras');
  await p.getByRole('button', { name: 'Confirmar cita de demostración' }).tap();
  await expect(p.getByRole('heading', { level: 1, name: 'Cita de demostración guardada' })).toBeVisible();
  assert.doesNotMatch(await p.locator('main').innerText(), /\.\./, 'la hora ya trae su punto');
  // En el panel se abre su semana, con lo que dejó escrito.
  await p.getByRole('link', { name: 'Verla en el panel' }).tap();
  await expect(p.getByText('Teléfono terminado en 0132')).toBeVisible();
  await expect(p.getByText('Queremos ver vestidos rosas')).toBeVisible();
}, { movil: true });

/* --- Eventos y paquetes --- */
prueba('eventos: abre salones, amplía escenas y lleva el salón a la cotización', async ({ p, ir }) => {
  await ir('/es/eventos');
  await p.getByRole('button', { name: 'Salón negro' }).first().click();
  await expect(p.getByRole('heading', { name: 'Salón negro' })).toBeVisible();
  await p.getByRole('button', { name: 'Ampliar: La mesa de honor' }).click();
  const d = p.getByRole('dialog', { name: 'La mesa de honor' });
  await expect(d.getByText('7 de 9')).toBeVisible();
  await d.getByRole('button', { name: 'Siguiente' }).click();
  await expect(p.getByRole('dialog', { name: 'La coronación' })).toBeVisible();
  await p.keyboard.press('Escape');
  await p.getByRole('button', { name: 'Ampliar: Salón negro' }).click();
  await p.getByRole('dialog', { name: 'Salón negro' }).getByRole('link', { name: 'Usar en mi cotización' }).click();
  await expect(p).toHaveURL(/\/es\/paquetes\?salon=negro/);
  await expect(p.getByRole('radio', { name: 'Salón negro' })).toBeChecked();
});

prueba('paquetes: puntos de partida, invitados y servicios recalculan el total', async ({ p, ir, demo }) => {
  await ir('/es/paquetes');
  const inv = p.locator('#invitacion');
  // Clásico: 120 invitados en el salón de los arcos.
  const clasico = 1500 + (2400 + 720) + (950 + 600) + (300 + 4080) + (260 + 360) + 1100;
  await expect(inv).toContainText(`$${clasico.toLocaleString('en-US')}`);
  await p.getByRole('checkbox', { name: /Banquete/ }).click();
  await expect(inv).toContainText(`$${(clasico - 4380).toLocaleString('en-US')}`);
  const regla = p.getByRole('slider', { name: 'Invitados' });
  await regla.focus();
  await p.keyboard.press('ArrowRight');
  await expect(inv).toContainText(`$${(clasico - 4380 + 140).toLocaleString('en-US')}`);
  await p.getByRole('button', { name: /Gran gala/ }).click();
  await expect(regla).toHaveValue('200');
  await p.getByLabel('Nombre de la quinceañera').fill('Sofía');
  await p.getByLabel('Fecha').fill('2027-09-18');
  await expect(inv).toContainText('Sofía');
  await expect(inv).toContainText(/18 de septiembre/i);
  await p.getByRole('button', { name: 'Guardar cotización' }).click();
  await p.getByRole('link', { name: 'Panel de la tienda' }).last().click();
  await expect(p).toHaveURL(/\/es\/panel\/cotizaciones$/);
  await expect(p.getByRole('heading', { name: 'Sofía' })).toBeVisible();
  const c = (await demo()).cotizaciones[0];
  assert.equal(c.servicios.length, 11);
  assert.equal(c.total, 1500 + 3600 + 1950 + 7100 + 860 + 1040 + 1420 + 1100 + 1450 + 780 + 520);
});

prueba('paquetes en portátil: el total y los botones acompañan aunque la invitación sea más alta que la ventana', async ({ p, ir }) => {
  for (const [ancho, alto] of [[1440, 774], [1366, 657], [1280, 720], [1024, 768], [1440, 900]]) {
    await p.setViewportSize({ width: ancho, height: alto });
    await ir('/es/paquetes');
    for (const punto of ['Clásico', 'Gran gala']) {
      await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await p.getByRole('button', { name: new RegExp(`^${punto}`) }).click();
      await p.waitForTimeout(700);
      await p.evaluate(() => scrollTo({ top: 1100, behavior: 'instant' }));
      await p.waitForTimeout(150);
      const fuera = await p.evaluate(() => [...document.querySelectorAll('#invitacion + p > *, #invitacion [role=status], #invitacion .t-2xl')].filter((x) => { const r = x.getBoundingClientRect(); return r.bottom > innerHeight || r.top < 40; }).map((x) => x.textContent));
      assert.deepEqual(fuera, [], `${ancho}×${alto}, ${punto}`);
    }
  }
});

prueba('paquetes: el presupuesto dice cuánto queda y llega al panel', async ({ p, ir, demo }) => {
  await ir('/es/paquetes');
  const inv = p.locator('#invitacion');
  const campo = p.getByLabel('Presupuesto');
  await expect(inv).not.toContainText('Presupuesto de');
  await campo.pressSequentially('13000');
  await expect(campo).toHaveValue('13,000');
  // Clásico: $12,270.
  await expect(inv).toContainText('Quedan $730');
  await p.getByRole('checkbox', { name: /Mesa de postres/ }).click();
  await expect(inv).toContainText('Quedan $10');
  await p.getByRole('checkbox', { name: /Barra/ }).click();
  await expect(inv).toContainText('Se pasa por $1,010');
  await expect(p.locator('#p-resta')).toHaveText('Se pasa por $1,010');
  await campo.fill('sin límite');
  await expect(campo).toHaveValue('');
  await expect(inv).not.toContainText('Presupuesto de');
  await campo.fill('14010');
  await expect(inv).toContainText('Justo en el presupuesto');
  await p.getByLabel('Nombre de la quinceañera').fill('Regina');
  await p.getByRole('button', { name: 'Guardar cotización' }).click();
  await p.getByRole('link', { name: 'Panel de la tienda' }).last().click();
  const ficha = p.getByRole('listitem').filter({ has: p.getByRole('heading', { name: 'Regina' }) });
  await expect(ficha).toContainText('Presupuesto de $14,010');
  await expect(ficha).toContainText('Justo en el presupuesto');
  if ((await demo()).cotizaciones[0].presupuesto !== 14010) throw new Error('no se guardó el presupuesto');
});

prueba('paquetes: sin servicios no se guarda y al imprimir solo sale la invitación', async ({ p, ir }) => {
  await ir('/es/paquetes');
  for (const c of await p.getByRole('checkbox', { checked: true }).all().then((l) => l.map((_, i) => i))) { void c; await p.getByRole('checkbox', { checked: true }).first().click(); }
  await expect(p.getByText('Elige al menos un servicio')).toBeVisible();
  await expect(p.getByRole('button', { name: 'Guardar cotización' })).toBeDisabled();
  await p.emulateMedia({ media: 'print' });
  await expect(p.locator('#invitacion')).toBeVisible();
  await expect(p.getByRole('heading', { level: 1, name: 'Arma tu noche' })).toBeHidden();
  await expect(p.getByText('Prototipo desarrollado por SHINOVARE').first()).toBeVisible();
});
