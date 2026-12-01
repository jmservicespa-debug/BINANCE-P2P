import { test } from 'node:test';
import assert from 'node:assert/strict';
import { temporadaNavidad, hayNavidad } from '../public/js/navidad.js';

test('la decoración navideña solo aparece del 1 de diciembre al 6 de enero', () => {
  assert.equal(temporadaNavidad(new Date(2026, 10, 30)), false);
  assert.equal(temporadaNavidad(new Date(2026, 11, 1)), true);
  assert.equal(temporadaNavidad(new Date(2026, 11, 31)), true);
  assert.equal(temporadaNavidad(new Date(2027, 0, 6)), true);
  assert.equal(temporadaNavidad(new Date(2027, 0, 7)), false);
});

test('?navidad= permite verla fuera de temporada o apagarla', () => {
  const fuera = new Date(2026, 5, 1), dentro = new Date(2026, 11, 10);
  assert.equal(hayNavidad(fuera, ''), false);
  assert.equal(hayNavidad(dentro, ''), true);
  assert.equal(hayNavidad(fuera, '?navidad=si'), true);
  assert.equal(hayNavidad(dentro, '?navidad=no'), false);
});
