import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clave, deClave, hora, HORAS, horasLibres, mesDe, rejilla, sumaDias } from '../../lib/fechas.ts';
import { INVITADOS, importe, LISTA_SERVICIOS, PRESETS, saldo, SALONES, total } from '../../lib/paquetes.ts';

test('las claves de fecha no se mueven con el huso ni con el cambio de hora', () => {
  for (let i = 0; i < 800; i++) {
    const d = sumaDias(new Date(2026, 0, 1), i);
    assert.equal(clave(deClave(clave(d))), clave(d));
    assert.equal(clave(sumaDias(d, 1)), clave(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)));
  }
});

test('la rejilla del mes empieza en lunes y cubre todos los días', () => {
  for (let m = 0; m < 24; m++) {
    const mes = mesDe(new Date(2026, 0, 15), m), r = rejilla(mes);
    assert.equal(r.length % 7, 0);
    assert.equal(r[0]!.getDay(), 1);
    const dias = r.filter((d) => d.getMonth() === mes.getMonth());
    assert.equal(dias.length, new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate());
  }
});

test('la agenda simulada es estable, descansa en festivos y quita lo ya reservado', () => {
  const k = '2027-03-06';
  const libres = horasLibres(k);
  assert.deepEqual(libres, horasLibres(k));
  assert.ok(libres.every((h) => (HORAS as readonly string[]).includes(h)));
  assert.deepEqual(horasLibres('2027-01-01'), []);
  assert.deepEqual(horasLibres('2027-12-25'), []);
  const [primera] = libres;
  assert.ok(primera && !horasLibres(k, [`${k} ${primera}`]).includes(primera));
});

test('la hora se escribe como en la tienda', () => {
  assert.match(hora('14:30', 'en'), /^2:30\sPM$/);
  assert.match(hora('14:30', 'es'), /^2:30\sp\.\s?m\.$/);
});

test('la cotización suma servicios, invitados y salón', () => {
  const c = { invitados: 100, salon: 'arcos' as const, servicios: ['banquete' as const, 'salon' as const] };
  assert.equal(total(c), 300 + 34 * 100 + 2400 + 6 * 100);
  assert.equal(total({ ...c, servicios: [] }), 0);
  assert.ok(importe('salon', 100, 'negro') > importe('salon', 100, 'arcos'));
  assert.equal(importe('banquete', 100, 'negro'), importe('banquete', 100, 'arcos'), 'el salón solo cambia la renta');
  for (const s of Object.keys(SALONES) as (keyof typeof SALONES)[])
    for (let n = INVITADOS.min; n < INVITADOS.max; n += INVITADOS.paso)
      assert.ok(total({ invitados: n + INVITADOS.paso, salon: s, servicios: LISTA_SERVICIOS }) > total({ invitados: n, salon: s, servicios: LISTA_SERVICIOS }));
  assert.equal(saldo(c), null, 'sin presupuesto no hay saldo');
  assert.equal(saldo({ ...c, presupuesto: 7000 }), 300);
  assert.equal(saldo({ ...c, presupuesto: 6700 }), 0);
  assert.equal(saldo({ ...c, presupuesto: 6000 }), -700);
  for (const p of Object.values(PRESETS)) assert.ok(p.invitados >= INVITADOS.min && p.invitados <= INVITADOS.max && p.invitados % INVITADOS.paso === 0);
});
