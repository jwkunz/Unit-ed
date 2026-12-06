import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const engine = require('../web/engine.js');

function approxEqual(actual, expected, relTol = 1e-6, absTol = 1e-12) {
  const diff = Math.abs(actual - expected);
  const scale = Math.max(Math.abs(expected), 1);
  assert.ok(
    diff <= Math.max(absTol, relTol * scale),
    `Expected ${actual} to be within ${relTol} of ${expected} (diff=${diff})`
  );
}

test('contains all 9 categories and all 79 converters from unitconverters.net', () => {
  assert.equal(engine.CATEGORIES.length, 9);
  assert.equal(engine.CONVERTERS.length, 79);

  const counts = {};
  for (const c of engine.CONVERTERS) {
    counts[c.category] = (counts[c.category] || 0) + 1;
  }
  assert.deepEqual(counts, {
    common: 18,
    engineering: 8,
    heat: 10,
    fluids: 10,
    light: 5,
    electricity: 15,
    magnetism: 4,
    radiology: 4,
    other: 5
  });

  // Unique IDs and non-empty unique unit IDs per converter
  const ids = new Set();
  for (const c of engine.CONVERTERS) {
    assert.ok(!ids.has(c.id), `Duplicate converter id: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.units.length >= 4, `Converter ${c.id} has too few units`);
    const uIds = new Set();
    for (const u of c.units) {
      assert.ok(!uIds.has(u[0]), `Duplicate unit ${u[0]} in ${c.id}`);
      uIds.add(u[0]);
    }
  }
});

test('every converter executes convertAll cleanly and preserves identity for source unit', () => {
  for (const c of engine.CONVERTERS) {
    const units = engine.getUnits(c);
    const first = units[0];
    const sampleInput = c.mode === 'case' ? 'helloWorld_test-case' : c.mode === 'numbers' ? '42' : '12.5';
    const res = engine.convertAll(c.id, first.id, sampleInput);
    assert.equal(res.ok, true, `Converter ${c.id} failed: ${res.error}`);
    assert.equal(res.results.length, units.length);
    const src = res.results.find((r) => r.isSource);
    assert.ok(src, `Missing source result for ${c.id}`);
    if (c.mode !== 'case' && c.mode !== 'numbers') {
      approxEqual(src.value, 12.5, 1e-10);
    }
    for (const r of res.results) {
      assert.ok(typeof r.formatted === 'string' && r.formatted.length > 0, `Empty formatted value in ${c.id}:${r.id}`);
    }
  }
});

test('length physical accuracy', () => {
  const r = engine.convertAll('length', 'm', '1');
  const byId = Object.fromEntries(r.results.map((x) => [x.id, x.value]));
  approxEqual(byId.cm, 100);
  approxEqual(byId.in, 39.37007874015748);
  approxEqual(byId.ft, 3.280839895013123);
  approxEqual(byId.mi, 1 / 1609.344);
  approxEqual(byId.nmi, 1 / 1852);
});

test('temperature scales accuracy', () => {
  const boil = engine.convertAll('temperature', 'C', '100');
  const byId = Object.fromEntries(boil.results.map((x) => [x.id, x.value]));
  approxEqual(byId.F, 212);
  approxEqual(byId.K, 373.15);
  approxEqual(byId.R, 671.67);
  approxEqual(byId.Re, 80);
  approxEqual(byId.De, 0);

  const cross = engine.convertAll('temperature', 'F', '-40');
  const cById = Object.fromEntries(cross.results.map((x) => [x.id, x.value]));
  approxEqual(cById.C, -40);
});

test('fuel consumption direct & inverse accuracy', () => {
  const r = engine.convertAll('fuel-consumption', 'mpg_us', '30');
  const byId = Object.fromEntries(r.results.map((x) => [x.id, x.value]));
  approxEqual(byId.l_100km, 7.8404861, 1e-5);
  approxEqual(byId.km_l, 12.754311, 1e-5);

  // Round-trip from inverse unit L/100km back to mpg_us
  const r2 = engine.convertAll('fuel-consumption', 'l_100km', String(byId.l_100km));
  const byId2 = Object.fromEntries(r2.results.map((x) => [x.id, x.value]));
  approxEqual(byId2.mpg_us, 30, 1e-6);
});

test('frequency-wavelength conversion (c = f * lambda)', () => {
  const r = engine.convertAll('frequency-wavelength', 'MHz', '299.792458');
  const byId = Object.fromEntries(r.results.map((x) => [x.id, x.value]));
  approxEqual(byId.wl_m, 1.0, 1e-9);
  approxEqual(byId.wl_cm, 100.0, 1e-9);
  approxEqual(byId.GHz, 0.299792458, 1e-9);

  const r2 = engine.convertAll('frequency-wavelength', 'wl_nm', '500');
  const b2 = Object.fromEntries(r2.results.map((x) => [x.id, x.value]));
  approxEqual(b2.THz, 299792458 / 500e-9 / 1e12, 1e-6);
});

test('numbers radix and roman numerals', () => {
  const r = engine.convertAll('numbers', 'base16', '0xFF');
  const byId = Object.fromEntries(r.results.map((x) => [x.id, x.formatted]));
  assert.equal(byId.base10, '255');
  assert.equal(byId.base2, '11111111');
  assert.equal(byId.base8, '377');
  assert.equal(byId.roman, 'CCLV');

  const r2 = engine.convertAll('numbers', 'roman', 'MMXXVI');
  const b2 = Object.fromEntries(r2.results.map((x) => [x.id, x.formatted]));
  assert.equal(b2.base10, '2026');
});

test('case converter transformations', () => {
  const r = engine.convertAll('case', 'raw', 'unit_converterEngine-v2');
  const byId = Object.fromEntries(r.results.map((x) => [x.id, x.formatted]));
  assert.equal(byId.camel, 'unitConverterEngineV2');
  assert.equal(byId.pascal, 'UnitConverterEngineV2');
  assert.equal(byId.snake, 'unit_converter_engine_v2');
  assert.equal(byId.screaming_snake, 'UNIT_CONVERTER_ENGINE_V2');
  assert.equal(byId.kebab, 'unit-converter-engine-v2');
  assert.equal(byId.upper, 'UNIT_CONVERTERENGINE-V2');
});

test('engineering, electricity, magnetism, radiology, sound, typography, lumber spot checks', () => {
  const p = engine.convertAll('pressure', 'atm', '1');
  approxEqual(Object.fromEntries(p.results.map((x) => [x.id, x.value])).psi, 14.695948775, 1e-5);

  const tq = engine.convertAll('torque', 'ft_lbf', '100');
  approxEqual(Object.fromEntries(tq.results.map((x) => [x.id, x.value])).Nm, 135.581794833, 1e-6);

  const mag = engine.convertAll('magnetic-flux-density', 'T', '1');
  approxEqual(Object.fromEntries(mag.results.map((x) => [x.id, x.value])).G, 10000, 1e-9);

  const rad = engine.convertAll('radiation-activity', 'Ci', '1');
  approxEqual(Object.fromEntries(rad.results.map((x) => [x.id, x.value])).GBq, 37, 1e-9);

  const snd = engine.convertAll('sound', 'Np', '1');
  approxEqual(Object.fromEntries(snd.results.map((x) => [x.id, x.value])).dB, 8.685889638, 1e-6);

  const typ = engine.convertAll('typography', 'in', '1');
  const tMap = Object.fromEntries(typ.results.map((x) => [x.id, x.value]));
  approxEqual(tMap.pt, 72, 1e-9);
  approxEqual(tMap.pc, 6, 1e-9);
  approxEqual(tMap.px, 96, 1e-9);

  const lum = engine.convertAll('volume-lumber', 'cord', '1');
  approxEqual(Object.fromEntries(lum.results.map((x) => [x.id, x.value])).ft3, 128, 1e-9);
});
