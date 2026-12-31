import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VESTIDOS } from '../../lib/catalogo.ts';
import { clave, HORAS, horasLibres, sumaDias } from '../../lib/fechas.ts';
import { azar, citasSimuladas, cotizacionesSimuladas, lunesDe, marcas, masVistos, pedidosSimulados, SEMANAS, ventasPorSemana, ventasRecientes } from '../../lib/semillas.ts';

const FECHAS = [new Date(2026, 11, 31), new Date(2027, 0, 1), new Date(2027, 1, 28), new Date(2027, 2, 14), new Date(2028, 1, 29)];

test('los registros simulados son los mismos en cada visita del día', () => {
  for (const hoy of FECHAS) {
    assert.deepEqual(pedidosSimulados(hoy), pedidosSimulados(hoy));
    assert.deepEqual(citasSimuladas(hoy), citasSimuladas(hoy));
  }
  assert.ok(azar('a') >= 0 && azar('a') < 1 && azar('a') !== azar('b'));
});

test('ningún pedido tiene fecha futura y los números siguen el orden de llegada', () => {
  for (const hoy of FECHAS) {
    const p = pedidosSimulados(hoy);
    assert.ok(p.length > 20);
    assert.equal(new Set(p.map((x) => x.id)).size, p.length);
    p.forEach((x, i) => {
      assert.ok(x.fecha <= clave(hoy));
      if (i) assert.ok(p[i - 1]!.fecha >= x.fecha && Number(p[i - 1]!.id.slice(2)) > Number(x.id.slice(2)));
      const v = VESTIDOS.find((y) => y.slug === x.articulos[0]!.slug)!;
      assert.ok(v.colores.includes(x.articulos[0]!.color));
    });
  }
});

test('la gráfica cuadra con los pedidos', () => {
  for (const hoy of FECHAS) {
    const p = pedidosSimulados(hoy), s = ventasPorSemana(p, hoy);
    assert.equal(s.length, SEMANAS);
    assert.equal(s.at(-1)!.lunes, clave(lunesDe(hoy)));
    assert.equal(s.reduce((t, x) => t + x.total, 0), p.reduce((t, x) => t + x.total, 0));
    assert.equal(s.reduce((t, x) => t + x.pedidos, 0), p.length);
    const { ahora, antes } = ventasRecientes(p, hoy);
    assert.ok(ahora > 0 && antes > 0, clave(hoy));
  }
});

test('las citas del panel son las horas ocupadas del calendario público', () => {
  const hoy = FECHAS[3]!, citas = citasSimuladas(hoy);
  for (let i = 0; i <= 45; i++) {
    const k = clave(sumaDias(hoy, i)), libres = horasLibres(k);
    const tomadas = citas.filter((c) => c.fecha === k).map((c) => c.hora);
    if (libres.length) assert.deepEqual(tomadas, HORAS.filter((h) => !libres.includes(h)));
    else assert.deepEqual(tomadas, []);
  }
});

test('las fiestas cotizadas caen en sábado y el eje usa marcas redondas', () => {
  for (const c of cotizacionesSimuladas(FECHAS[0]!)) assert.equal(new Date(`${c.fecha}T12:00`).getDay(), 6);
  assert.deepEqual(marcas(11080), [0, 5000, 10000, 15000]);
  assert.deepEqual(marcas(0).slice(0, 1), [0]);
  assert.equal(masVistos().length, 5);
});
