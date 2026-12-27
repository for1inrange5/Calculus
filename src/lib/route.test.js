import { describe, expect, it } from 'vitest';
import {
  buildLabHref,
  defaultDerivative,
  defaultIntegral,
  defaultLab,
  parseRoute,
  serializeLab,
} from './route.js';

describe('routing hash', () => {
  it('membaca bab dan fallback ke Bab 0 untuk hash kosong/tidak valid', () => {
    expect(parseRoute('')).toEqual({ type: 'chapter', id: 0 });
    expect(parseRoute('#bab-4')).toEqual({ type: 'chapter', id: 4 });
    expect(parseRoute('#bab-0')).toEqual({ type: 'chapter', id: 0 });
    expect(parseRoute('#bab-9')).toEqual({ type: 'chapter', id: 9 });
    expect(parseRoute('#bab-10')).toEqual({ type: 'chapter', id: 0 });
    expect(parseRoute('#bab-abc')).toEqual({ type: 'chapter', id: 0 });
    expect(parseRoute('#lain')).toEqual({ type: 'chapter', id: 0 });
  });

  it('deep link integral: #lab?mode=integral&curve=quad&n=12&method=mid', () => {
    const route = parseRoute('#lab?mode=integral&curve=quad&n=12&method=mid');
    expect(route.type).toBe('lab');
    expect(route.mode).toBe('integral');
    expect(route.integral).toEqual({
      curveId: 'quad',
      t: 8,
      k: 1,
      n: 12,
      method: 'mid',
      labels: true,
    });
    expect(route.derivative).toEqual(defaultDerivative());
  });

  it('deep link turunan: membaca t, dt, k, curve, labels', () => {
    const route = parseRoute('#lab?mode=derivative&curve=exp&t=3.5&dt=0.05&k=1.5&labels=0');
    expect(route.type).toBe('lab');
    expect(route.mode).toBe('derivative');
    expect(route.derivative).toEqual({
      curveId: 'exp',
      t: 3.5,
      dt: 0.05,
      k: 1.5,
      labels: false,
    });
  });
});

describe('serialisasi & preset laboratorium', () => {
  it('defaultLab bertahan setelah serialize → parse (round-trip)', () => {
    const lab = defaultLab();
    const hash = serializeLab(lab);
    expect(hash.startsWith('#lab?mode=derivative&')).toBe(true);
    const route = parseRoute(hash);
    expect(route.mode).toBe('derivative');
    expect(route.derivative).toEqual(lab.derivative);
    expect(route.integral).toEqual(defaultIntegral());
  });

  it('round-trip untuk state integral kustom dan parameter terkuantisasi', () => {
    const lab = {
      mode: 'integral',
      derivative: defaultDerivative(),
      integral: { curveId: 'quad', t: 6.35, k: 1.25, n: 48, method: 'left', labels: false },
    };
    const route = parseRoute(serializeLab(lab));
    expect(route.mode).toBe('integral');
    expect(route.integral).toEqual(lab.integral);
  });

  it('menjepit nilai di luar batas dan memvalidasi parameter yang tidak dikenal', () => {
    const derivative = parseRoute('#lab?mode=derivative&curve=ngawur&t=99&dt=0&k=-5&labels=0');
    expect(derivative.derivative.curveId).toBe('wave');
    expect(derivative.derivative.t).toBe(8);
    expect(derivative.derivative.dt).toBe(0.05);
    expect(derivative.derivative.k).toBe(0.2);
    expect(derivative.derivative.labels).toBe(false);

    const integral = parseRoute('#lab?mode=integral&t=0.01&n=999&method=ngawur&k=9');
    expect(integral.integral.t).toBe(0.5);
    expect(integral.integral.n).toBe(64);
    expect(integral.integral.method).toBe('mid');
    expect(integral.integral.k).toBe(2);
  });

  it('#lab tanpa query memakai default laboratorium', () => {
    const route = parseRoute('#lab');
    expect(route.type).toBe('lab');
    expect(route.mode).toBe('derivative');
    expect(route.derivative).toEqual(defaultDerivative());
    expect(route.integral).toEqual(defaultIntegral());
  });

  it('buildLabHref membuat tautan preset yang bisa diparse kembali', () => {
    const href = buildLabHref({ mode: 'integral', curveId: 'wave', t: 9, n: 12, method: 'mid' });
    expect(href.startsWith('#lab?mode=integral&')).toBe(true);
    const route = parseRoute(href);
    expect(route.mode).toBe('integral');
    expect(route.integral).toEqual({
      curveId: 'wave',
      t: 9,
      k: 1,
      n: 12,
      method: 'mid',
      labels: true,
    });

    const derivativeHref = buildLabHref({
      mode: 'derivative',
      curveId: 'quad',
      t: 3,
      dt: 2,
      k: 1,
    });
    const derivativeRoute = parseRoute(derivativeHref);
    expect(derivativeRoute.derivative).toEqual({
      curveId: 'quad',
      t: 3,
      dt: 2,
      k: 1,
      labels: true,
    });

    // Preset kosong tetap menghasilkan tautan valid dengan mode turunan.
    expect(parseRoute(buildLabHref({})).mode).toBe('derivative');
  });
});
