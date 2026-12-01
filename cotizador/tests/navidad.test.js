import { test } from 'node:test';
import assert from 'node:assert/strict';
import { temporadaNavidad, estiloNavidad, NAVIDAD_ESTILO } from '../public/js/navidad.js';

test('la decoración navideña solo aparece del 1 de diciembre al 6 de enero', () => {
  assert.equal(temporadaNavidad(new Date(2026, 10, 30)), false);
  assert.equal(temporadaNavidad(new Date(2026, 11, 1)), true);
  assert.equal(temporadaNavidad(new Date(2026, 11, 31)), true);
  assert.equal(temporadaNavidad(new Date(2027, 0, 6)), true);
  assert.equal(temporadaNavidad(new Date(2027, 0, 7)), false);
});

test('?navidad= permite probar un estilo o apagarla', () => {
  const fuera = new Date(2026, 5, 1), dentro = new Date(2026, 11, 10);
  assert.equal(estiloNavidad(fuera, ''), null);
  assert.equal(estiloNavidad(dentro, ''), NAVIDAD_ESTILO);
  assert.equal(estiloNavidad(fuera, '?navidad=marco'), 'marco');
  assert.equal(estiloNavidad(dentro, '?navidad=no'), null);
  assert.equal(estiloNavidad(dentro, '?navidad=otra'), NAVIDAD_ESTILO);
});
