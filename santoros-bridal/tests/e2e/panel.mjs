import { assert, expect, prueba } from './marco.mjs';

const PEDIDO = { id: 'P-PRUEBA', fecha: '2020-01-01', nombre: 'Clienta de ejemplo', articulos: [{ id: 'A-1', tipo: 'vestido', slug: 'granada', color: 'vino', talla: 8, cantidad: 1, precio: 2180 }], entrega: 'tienda', total: 2180, estado: 'nuevo', propio: true };

prueba('panel: resumen con cifras, gráfica con teclado y tabla', async ({ p, ir }) => {
  await ir('/es/panel');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(/^\S+, \d+ de \S+$/);
  for (const n of ['Ventas, últimos 30 días', 'Citas, próximos 7 días', 'Pedidos en taller', 'Cotizaciones abiertas']) await expect(p.getByRole('term').filter({ hasText: n })).toBeVisible();
  assert.match(await p.locator('dl').first().innerText(), /\$[1-9][\d,]+/);
  const barras = p.getByRole('figure').getByRole('button', { name: /^Semana del/ });
  await expect(barras).toHaveCount(12);
  await barras.nth(4).focus();
  const dicho = await barras.nth(4).getAttribute('aria-label');
  await expect(p.getByRole('figure').locator('strong')).toHaveText(dicho.match(/\$\d[\d,]*\d/)[0]);
  await p.getByRole('button', { name: 'Ver como tabla' }).click();
  await expect(p.getByRole('figure').getByRole('row')).toHaveCount(13);
  await p.getByRole('link', { name: 'Ver todo: Próximas citas' }).click();
  await expect(p).toHaveURL(/\/es\/panel\/citas$/);
});

prueba('panel: si las ventas no cambian, lo dice con palabras y no con un «0%»', async ({ p, ir }) => {
  await p.clock.setFixedTime(new Date(2027, 0, 2, 12));
  await ir('/es/panel');
  await expect(p.getByRole('heading', { level: 1 })).toHaveText(/^sábado, 2 de enero$/i);
  await expect(p.getByText('Igual que los 30 anteriores')).toBeVisible();
  await ir('/en/panel');
  await expect(p.getByText('Same as the previous 30')).toBeVisible();
});

prueba('panel: busca, filtra y mueve un pedido por el taller', async ({ p, ir, demo }) => {
  await ir('/es/panel/pedidos');
  const filas = p.locator('tbody tr');
  await expect(filas).toHaveCount(12);
  await p.getByRole('button', { name: 'Ver más pedidos' }).click();
  await expect(filas).toHaveCount(24);
  await p.getByRole('button', { name: /^En taller \(/ }).click();
  for (const s of await p.locator('tbody select').all()) await expect(s).toHaveValue('taller');
  await p.getByRole('button', { name: /^Todos \(/ }).click();
  await p.getByLabel('Buscar por nombre o número').fill('p-prueba');
  await expect(filas).toHaveCount(1);
  await p.getByRole('button', { name: 'P-PRUEBA' }).click();
  const d = p.getByRole('dialog', { name: 'Pedido P-PRUEBA' });
  await d.getByRole('button', { name: 'Pasar a: en taller' }).click();
  await d.getByRole('button', { name: 'Pasar a: listo' }).click();
  await expect(d.locator('[aria-current=step]')).toHaveText('Listo');
  await p.keyboard.press('Escape');
  await expect(p.getByLabel('Estado: P-PRUEBA')).toHaveValue('listo');
  await p.reload();
  assert.equal((await demo()).pedidos[0].estado, 'listo');
  await p.getByLabel('Buscar por nombre o número').fill('zzz');
  await expect(p.getByText('Nada coincide con esa búsqueda.')).toBeVisible();
}, { inicio: { pedidos: [PEDIDO] } });

prueba('panel: confirma, cancela y deshace citas', async ({ p, ir }) => {
  await ir('/es/panel/citas');
  await p.getByRole('button', { name: 'Semana siguiente' }).click();
  await p.getByRole('button', { name: 'Semana siguiente' }).click();
  const confirmar = p.getByRole('button', { name: /^Confirmar:/ });
  const n = await confirmar.count();
  assert.ok(n > 0, 'debe haber citas por confirmar');
  await confirmar.first().click();
  await expect(confirmar).toHaveCount(n - 1);
  await p.getByRole('button', { name: 'Deshacer' }).click();
  await expect(confirmar).toHaveCount(n);
  const cancelar = p.getByRole('button', { name: /^Cancelar:/ }), m = await cancelar.count();
  await cancelar.first().click();
  await expect(cancelar).toHaveCount(m - 1);
  await p.getByRole('button', { name: /^Reabrir:/ }).first().click();
  await expect(cancelar).toHaveCount(m);
  await p.getByRole('button', { name: 'Ir a hoy' }).click();
  await expect(p.getByRole('button', { name: 'Ir a hoy' })).toHaveCount(0);
});

prueba('panel: una talla en cero sale agotada en la ficha y del filtro', async ({ p, ir }) => {
  await ir('/es/panel/inventario');
  const n = p.getByLabel('Candela, talla 4', { exact: true });
  await expect(n).toHaveText('1');
  await p.getByRole('button', { name: 'Quitar una unidad: Candela, talla 4', exact: true }).click();
  await expect(n).toHaveText('0');
  await p.getByRole('link', { name: 'Ver ficha: Candela' }).click();
  await expect(p.getByRole('radio', { name: '4, Agotada' })).toBeVisible();
  await ir('/es/vestidos?talla=4');
  await expect(p.getByRole('link', { name: 'Candela' })).toHaveCount(0);
});

prueba('panel: envía y acepta una cotización, y la demo se reinicia', async ({ p, ir, demo }) => {
  await ir('/es/panel/cotizaciones');
  await p.getByRole('button', { name: 'Marcar como enviada: Ximena R.' }).click();
  await p.getByRole('button', { name: 'Marcar como aceptada: Ximena R.' }).click();
  await expect(p.getByRole('button', { name: /: Ximena R\.$/ })).toHaveCount(0);
  assert.equal(Object.values((await demo()).estados).at(-1), 'aceptada');
  await p.getByRole('button', { name: 'Reiniciar la demo' }).click();
  await p.getByRole('button', { name: 'No, conservar' }).click();
  await p.getByRole('button', { name: 'Reiniciar la demo' }).click();
  await p.getByRole('button', { name: 'Sí, reiniciar' }).click();
  await expect(p.getByRole('button', { name: 'Marcar como enviada: Ximena R.' })).toBeVisible();
});

prueba('panel móvil: las secciones se recorren y el pedido cambia de estado', async ({ p, ir }) => {
  await ir('/es/panel');
  const nav = p.getByRole('navigation', { name: 'Secciones del panel' });
  await nav.getByRole('link', { name: 'Pedidos' }).tap();
  await p.getByLabel('Estado: P-PRUEBA').selectOption('entregado');
  await expect(p.getByText('P-PRUEBA: Entregado').first()).toBeVisible();
  await nav.getByRole('link', { name: 'Vestidos' }).tap();
  await expect(p.getByRole('heading', { level: 1, name: 'Vestidos' })).toBeVisible();
  // La sección activa queda a la vista aunque sea la última y se entre directo.
  await ir('/es/panel/cotizaciones');
  await expect(nav.getByRole('link', { name: 'Cotizaciones' })).toBeInViewport({ ratio: 1 });
}, { movil: true, inicio: { pedidos: [PEDIDO] } });

prueba('panel en inglés: fechas, estados y secciones traducidos', async ({ p, ir }) => {
  await ir('/en/panel/pedidos');
  await expect(p.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
  const texto = await p.locator('main').innerText();
  assert.doesNotMatch(texto, /Pedido|Entrega|taller|Talla|Recoger/);
});
