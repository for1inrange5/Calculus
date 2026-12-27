import { describe, expect, it } from 'vitest';
import {
  CURVES,
  DOMAIN_MAX,
  EASE_DURATION_MS,
  RIEMANN_METHODS,
  clamp,
  easeOutCubic,
  easedInterpolate,
  getCurve,
  getMethodLabel,
  niceScale,
  rangeOverDomain,
  riemannRects,
  riemannSum,
  sampleFunction,
  secantRate,
  signOf,
} from './calculus.js';

const T_VALUES = [0, 0.5, 1.5, 2, 3, 4, 6, 8, 9, 11.5, 12];
const K_VALUES = [0.2, 1, 1.35, 2];
const M0 = { wave: 50, linear: 20, quad: 10, exp: 80 };

/** Simpson composite untuk ∫₀ᵗ rate(τ) dτ — pembanding numerik independen. */
function simpsonRate(curve, k, t, n = 200) {
  if (t === 0) return 0;
  const steps = n % 2 === 0 ? n : n + 1;
  const h = t / steps;
  let total = curve.rate(0, k) + curve.rate(t, k);
  for (let i = 1; i < steps; i += 1) {
    total += (i % 2 === 0 ? 2 : 4) * curve.rate(i * h, k);
  }
  return (total * h) / 3;
}

describe('definisi kurva', () => {
  it('memiliki empat kurva contoh dengan id dan nilai awal yang konsisten', () => {
    expect(CURVES.map((curve) => curve.id)).toEqual(['wave', 'linear', 'quad', 'exp']);
    for (const curve of CURVES) {
      expect(curve.integral(0, 1)).toBeCloseTo(0, 12);
      expect(curve.value(0, 1)).toBeCloseTo(M0[curve.id], 12);
      for (const k of K_VALUES) {
        expect(curve.value(0, k)).toBeCloseTo(M0[curve.id], 12);
      }
    }
  });

  it('getCurve mengembalikan kurva berdasarkan id atau fallback wave', () => {
    expect(getCurve('quad').id).toBe('quad');
    expect(getCurve('tidak-ada').id).toBe('wave');
    expect(getCurve(null).id).toBe('wave');
  });

  it('getMethodLabel memetakan kiri/tengah/kanan', () => {
    expect(RIEMANN_METHODS.map((item) => item.id)).toEqual(['left', 'mid', 'right']);
    expect(getMethodLabel('left')).toBe('Kiri');
    expect(getMethodLabel('mid')).toBe('Tengah');
    expect(getMethodLabel('right')).toBe('Kanan');
    expect(getMethodLabel('aneh')).toBe('Tengah');
  });
});

describe.each(CURVES.map((curve) => [curve.id, curve]))('kurva %s', (_id, curve) => {
  it('rate adalah turunan eksak dari value (uji beda hingga pusat)', () => {
    const h = 1e-4;
    for (const k of K_VALUES) {
      for (const t of T_VALUES) {
        const numeric = (curve.value(t + h, k) - curve.value(t - h, k)) / (2 * h);
        const exact = curve.rate(t, k);
        expect(Math.abs(numeric - exact)).toBeLessThan(2e-4 * (1 + Math.abs(exact)));
      }
    }
  });

  it('integral(t) === value(t) - value(0) dan turunannya sama dengan rate', () => {
    const h = 1e-4;
    for (const k of K_VALUES) {
      const m0 = curve.value(0, k);
      for (const t of T_VALUES) {
        expect(Math.abs(curve.integral(t, k) - (curve.value(t, k) - m0))).toBeLessThan(1e-9);
        const numericRate = (curve.integral(t + h, k) - curve.integral(t - h, k)) / (2 * h);
        const exact = curve.rate(t, k);
        expect(Math.abs(numericRate - exact)).toBeLessThan(2e-4 * (1 + Math.abs(exact)));
      }
    }
  });

  it('integral cocok dengan integral numerik (Simpson) dari rate', () => {
    for (const k of K_VALUES) {
      for (const t of [0.5, 2, 3, 4, 6, 8, 9, 12]) {
        const numeric = simpsonRate(curve, k, t);
        expect(Math.abs(numeric - curve.integral(t, k))).toBeLessThan(1e-5);
      }
    }
  });
});

describe('nilai khas kurva', () => {
  it('kurva Naik-turun: puncak 70 kg di t=3, lembah 30 kg di t=9, laju nol di keduanya', () => {
    const wave = getCurve('wave');
    expect(wave.value(3, 1)).toBeCloseTo(70, 10);
    expect(wave.value(9, 1)).toBeCloseTo(30, 10);
    expect(Math.abs(wave.rate(3, 1))).toBeLessThan(1e-10);
    expect(Math.abs(wave.rate(9, 1))).toBeLessThan(1e-10);
    expect(wave.rate(0, 1)).toBeCloseTo((10 * Math.PI) / 3, 10);
    expect(wave.rate(6, 1)).toBeCloseTo((-10 * Math.PI) / 3, 10);
    expect(signOf(wave.rate(1, 1))).toBe(1);
    expect(signOf(wave.rate(3, 1))).toBe(0);
    expect(signOf(wave.rate(4.5, 1))).toBe(-1);
  });

  it('kurva Lurus: laju konstan dan sekan selalu sama dengan laju sesaat', () => {
    const linear = getCurve('linear');
    for (const k of K_VALUES) {
      for (const t of T_VALUES) {
        expect(linear.rate(t, k)).toBeCloseTo(3 * k, 12);
        expect(secantRate(linear, k, t, 1)).toBeCloseTo(3 * k, 10);
      }
    }
    expect(linear.value(4, 1)).toBeCloseTo(32, 12);
    expect(linear.integral(4, 2)).toBeCloseTo(24, 12);
  });

  it('kurva Kuadratik: laju 0,6kt dan luas 0,3kt²', () => {
    const quad = getCurve('quad');
    expect(quad.value(4, 1)).toBeCloseTo(14.8, 12);
    expect(quad.rate(4, 1)).toBeCloseTo(2.4, 12);
    expect(quad.rate(3, 1)).toBeCloseTo(1.8, 12);
    expect(quad.integral(4, 1)).toBeCloseTo(4.8, 12);
  });

  it('kurva Eksponensial: meluruh menuju nol, laju selalu negatif', () => {
    const exp = getCurve('exp');
    for (const k of K_VALUES) {
      for (const t of T_VALUES) {
        expect(exp.value(t, k)).toBeGreaterThan(0);
        expect(exp.rate(t, k)).toBeLessThan(0);
        expect(exp.integral(t, k)).toBeLessThanOrEqual(0);
      }
    }
    expect(exp.value(0, 1)).toBeCloseTo(80, 12);
    expect(exp.value(12, 1)).toBeCloseTo(80 * Math.exp(-2), 10);
    expect(exp.rate(0, 1)).toBeCloseTo(-40 / 3, 10);
  });
});

describe('luas bertanda Naik-turun (k=1)', () => {
  const wave = getCurve('wave');
  it('+20 kg pada 0..3, -20 kg pada 0..9, nol pada 0..12', () => {
    expect(wave.integral(3, 1)).toBeCloseTo(20, 10);
    expect(wave.integral(9, 1)).toBeCloseTo(-20, 10);
    expect(Math.abs(wave.integral(12, 1))).toBeLessThan(1e-10);
    expect(wave.integral(8, 1)).toBeCloseTo(20 * Math.sin((4 * Math.PI) / 3), 10);
    expect(wave.integral(8, 1)).toBeLessThan(0);
  });

  it('jumlah Riemann mengikuti tanda area: positif 0..3, negatif 6..8', () => {
    expect(riemannSum(wave, 1, 0, 3, 4000, 'mid')).toBeCloseTo(20, 3);
    const negative = riemannSum(wave, 1, 6, 8, 4000, 'mid');
    expect(negative).toBeLessThan(0);
    expect(negative).toBeCloseTo(wave.integral(8, 1) - wave.integral(6, 1), 3);
    expect(riemannSum(wave, 1, 0, 12, 4000, 'mid')).toBeCloseTo(0, 2);
  });
});

describe('jumlah Riemann', () => {
  it('riemannRects: jumlah balok, lebar, titik sampel, dan jumlah luas konsisten', () => {
    const quad = getCurve('quad');
    for (const method of ['left', 'mid', 'right']) {
      for (const n of [2, 4, 12, 48, 64]) {
        const rects = riemannRects(quad, 1.3, 0, 8, n, method);
        expect(rects).toHaveLength(n);
        const totalWidth = rects.reduce((total, rect) => total + rect.dx, 0);
        expect(totalWidth).toBeCloseTo(8, 10);
        for (const rect of rects) {
          expect(rect.dx).toBeCloseTo(8 / n, 12);
          const expectedSample =
            method === 'left' ? rect.x0 : method === 'right' ? rect.x1 : (rect.x0 + rect.x1) / 2;
          expect(rect.sample).toBeCloseTo(expectedSample, 12);
          expect(rect.height).toBeCloseTo(quad.rate(rect.sample, 1.3), 12);
          expect(rect.area).toBeCloseTo(rect.height * rect.dx, 12);
        }
        const sum = riemannSum(quad, 1.3, 0, 8, n, method);
        expect(sum).toBeCloseTo(
          rects.reduce((total, rect) => total + rect.area, 0),
          10,
        );
      }
    }
  });

  it('kurva Lurus: laju konstan sehingga ketiga aturan tepat (galat 0)', () => {
    const linear = getCurve('linear');
    const k = 1.4;
    const exact = linear.integral(8, k);
    for (const method of ['left', 'mid', 'right']) {
      for (const n of [2, 4, 12, 48, 64]) {
        expect(Math.abs(riemannSum(linear, k, 0, 8, n, method) - exact)).toBeLessThan(1e-11);
      }
    }
    expect(secantRate(linear, k, 2, 0.5)).toBeCloseTo(linear.rate(2, k), 12);
  });

  it.each(CURVES.filter((curve) => curve.id !== 'linear').map((curve) => [curve.id, curve]))(
    'kurva %s: galat mengecil saat N naik untuk ketiga aturan',
    (_id, curve) => {
      const k = 1;
      const t = 8;
      const exact = curve.integral(t, k);
      for (const method of ['left', 'mid', 'right']) {
        const errors = [16, 64, 256].map((n) => Math.abs(riemannSum(curve, k, 0, t, n, method) - exact));
        if (method === 'mid' && curve.id === 'quad') {
          // Laju kurva kuadratik adalah fungsi linear, sehingga aturan titik tengah eksak.
          expect(errors[2]).toBeLessThan(1e-9);
        } else {
          expect(errors[1]).toBeLessThan(errors[0]);
          expect(errors[2]).toBeLessThan(errors[1]);
          expect(errors[0]).toBeGreaterThan(1e-6);
        }
        expect(Math.abs(riemannSum(curve, k, 0, t, 512, method) - exact)).toBeLessThan(0.2);
      }
      // Aturan Tengah jauh lebih akurat daripada Kiri/Kanan pada N yang sama.
      const mid64 = Math.abs(riemannSum(curve, k, 0, t, 64, 'mid') - exact);
      const left64 = Math.abs(riemannSum(curve, k, 0, t, 64, 'left') - exact);
      expect(mid64).toBeLessThan(left64);
    },
  );

  it('aturan Tengah paling akurat untuk kurva Kuadratik pada N yang sama', () => {
    const quad = getCurve('quad');
    const exact = quad.integral(8, 1);
    const err = (method) => Math.abs(riemannSum(quad, 1, 0, 8, 8, method) - exact);
    expect(err('mid')).toBeLessThan(err('left'));
    expect(err('mid')).toBeLessThan(err('right'));
  });
});

describe('utilitas numerik & grafik', () => {
  it('niceScale mencakup rentang, tick berurutan, dan seragam', () => {
    const samples = [
      [30, 70],
      [-10.47, 10.47],
      [0, 0],
      [5, 5],
      [-0.1, 0.1],
      [0, 96.4],
      [20, 56],
      [3, 3],
    ];
    for (const [lo, hi] of samples) {
      const scale = niceScale(lo, hi, 5);
      const minInput = Math.min(lo, hi);
      const maxInput = Math.max(lo, hi);
      expect(scale.min).toBeLessThanOrEqual(minInput + 1e-9);
      expect(scale.max).toBeGreaterThanOrEqual(maxInput - 1e-9);
      expect(scale.max).toBeGreaterThan(scale.min);
      expect(scale.step).toBeGreaterThan(0);
      expect(scale.ticks.length).toBeGreaterThanOrEqual(2);
      expect(scale.ticks[0]).toBeCloseTo(scale.min, 9);
      expect(scale.ticks[scale.ticks.length - 1]).toBeCloseTo(scale.max, 9);
      for (let i = 1; i < scale.ticks.length; i += 1) {
        expect(scale.ticks[i]).toBeGreaterThan(scale.ticks[i - 1]);
        expect(scale.ticks[i] - scale.ticks[i - 1]).toBeCloseTo(scale.step, 8);
      }
    }
    expect(niceScale(Number.NaN, 1).max).toBeGreaterThan(0);
  });

  it('rangeOverDomain menghitung min/max value & rate pada 0..12', () => {
    const wave = getCurve('wave');
    const valueRange = rangeOverDomain(wave, 1, 'value');
    expect(valueRange.min).toBeCloseTo(30, 8);
    expect(valueRange.max).toBeCloseTo(70, 8);
    const rateRange = rangeOverDomain(wave, 1, 'rate');
    expect(rateRange.max).toBeCloseTo((10 * Math.PI) / 3, 4);
    expect(rateRange.min).toBeCloseTo((-10 * Math.PI) / 3, 4);
    const expRange = rangeOverDomain(getCurve('exp'), 2, 'value');
    expect(expRange.max).toBeCloseTo(80, 10);
    expect(expRange.min).toBeGreaterThan(0);
  });

  it('sampleFunction menghasilkan titik berurutan dari 0 sampai DOMAIN_MAX', () => {
    const fn = getCurve('quad').value;
    const points = sampleFunction((x) => fn(x, 1), 12, 0, DOMAIN_MAX);
    expect(points).toHaveLength(13);
    expect(points[0].x).toBe(0);
    expect(points[12].x).toBeCloseTo(DOMAIN_MAX, 12);
    expect(points[6].y).toBeCloseTo(fn(6, 1), 12);
  });

  it('clamp, signOf, dan easing tipis berperilaku benar', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(signOf(0)).toBe(0);
    expect(signOf(1e-9)).toBe(0);
    expect(signOf(0.1)).toBe(1);
    expect(signOf(-0.1)).toBe(-1);
    expect(signOf(-1e-9, 1e-10)).toBe(-1);

    expect(EASE_DURATION_MS).toBeGreaterThanOrEqual(150);
    expect(EASE_DURATION_MS).toBeLessThanOrEqual(200);
    expect(easeOutCubic(-1)).toBe(0);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(2)).toBe(1);
    let last = -1;
    for (let i = 0; i <= 10; i += 1) {
      const v = easeOutCubic(i / 10);
      expect(v).toBeGreaterThanOrEqual(last);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
      last = v;
    }
    expect(easedInterpolate(10, 20, 0)).toBe(10);
    expect(easedInterpolate(10, 20, 1)).toBe(20);
    expect(easedInterpolate(10, 20, 0.5)).toBeCloseTo(18.75, 10);
  });

  it('secantRate adalah kemiringan garis sekan', () => {
    const quad = getCurve('quad');
    // m(t) = 10 + 0,3t²; dari t=2 ke t=4: (14,8 - 11,2)/2 = 1,8
    expect(secantRate(quad, 1, 2, 2)).toBeCloseTo(1.8, 12);
    // dari t=3 ke t=3+dt: 1,8 + 0,3 dt
    expect(secantRate(quad, 1, 3, 0.1)).toBeCloseTo(1.83, 12);
    expect(secantRate(quad, 1, 3, 0.01)).toBeCloseTo(1.803, 12);
  });
});
