/**
 * Inti matematika Calculus-Lab.
 *
 * Semua kurva contoh didefinisikan sebagai fungsi murni:
 *   m(t)        = value(t, k)      massa (kg)
 *   dm/dt       = rate(t, k)       laju sesaat (kg/s), turunan analitik eksak
 *   Δm(t)       = integral(t, k)   ∫₀ᵗ rate(τ, k) dτ = value(t, k) − value(0, k)
 *
 * Tidak ada state, DOM, atau efek samping di file ini sehingga bisa diuji langsung dengan Vitest.
 */

const r = String.raw;

/** Batas kanan domain waktu untuk semua grafik (detik). */
export const DOMAIN_MAX = 12;

/** Durasi easing tipis untuk transisi kanvas (milidetik); spesifikasi: 150–200 ms. */
export const EASE_DURATION_MS = 170;

/** Ambang kecil untuk menganggap laju/perubahan tepat nol (menghindari noise floating point). */
export const SIGN_EPSILON = 1e-7;

/** @typedef {'wave' | 'linear' | 'quad' | 'exp'} CurveId */
/** @typedef {'left' | 'mid' | 'right'} RiemannMethod */

/**
 * @typedef {Object} Curve
 * @property {CurveId} id
 * @property {string} label
 * @property {string} summary
 * @property {string} formulaTex
 * @property {string} rateTex
 * @property {string} deltaTex
 * @property {string} noteDerivative
 * @property {string} noteIntegral
 * @property {(t: number, k: number) => number} value
 * @property {(t: number, k: number) => number} rate
 * @property {(t: number, k: number) => number} integral
 */

/** @type {Curve[]} */
export const CURVES = [
  {
    id: 'wave',
    label: 'Naik-turun',
    summary: '50 + 20k sin(πt/6)',
    formulaTex: r`m(t) = 50 + 20k\sin\!\left(\frac{\pi t}{6}\right)`,
    rateTex: r`\frac{dm}{dt} = \frac{10\pi k}{3}\cos\!\left(\frac{\pi t}{6}\right)`,
    deltaTex: r`\Delta m(t) = \int_0^t \dot m(\tau)\,d\tau = 20k\sin\!\left(\frac{\pi t}{6}\right)`,
    noteDerivative:
      'Karena kurva naik-turun berosilasi, laju sesaatnya berubah tanda: nol di puncak (3 s) dan lembah (9 s).',
    noteIntegral:
      'Kurva naik-turun positif pada 0–3 s lalu negatif pada 3–9 s, sehingga massa naik lalu turun mengikuti luas bertanda.',
    value: (t, k) => 50 + 20 * k * Math.sin((Math.PI * t) / 6),
    rate: (t, k) => ((10 * Math.PI * k) / 3) * Math.cos((Math.PI * t) / 6),
    integral: (t, k) => 20 * k * Math.sin((Math.PI * t) / 6),
  },
  {
    id: 'linear',
    label: 'Lurus',
    summary: '20 + 3kt',
    formulaTex: r`m(t) = 20 + 3kt`,
    rateTex: r`\frac{dm}{dt} = 3k`,
    deltaTex: r`\Delta m(t) = \int_0^t \dot m(\tau)\,d\tau = 3kt`,
    noteDerivative:
      'Karena kurva lurus, garis sekan dan garis singgung selalu sejajar sehingga galatnya nol.',
    noteIntegral:
      'Untuk kurva lurus, lajunya konstan sehingga aturan kiri, tengah, dan kanan sama-sama memberi galat nol untuk setiap jumlah balok.',
    value: (t, k) => 20 + 3 * k * t,
    rate: (_t, k) => 3 * k,
    integral: (t, k) => 3 * k * t,
  },
  {
    id: 'quad',
    label: 'Kuadratik',
    summary: '10 + 0,3kt²',
    formulaTex: r`m(t) = 10 + 0{,}3kt^{2}`,
    rateTex: r`\frac{dm}{dt} = 0{,}6kt`,
    deltaTex: r`\Delta m(t) = \int_0^t \dot m(\tau)\,d\tau = 0{,}3kt^{2}`,
    noteDerivative:
      'Karena kurva kuadratik, laju sesaat naik sebanding waktu: makin besar waktunya, makin curam kurvanya.',
    noteIntegral:
      'Kurva kuadratik cekung ke atas, sehingga aturan kiri cenderung kurang dan aturan kanan cenderung lebih. Karena lajunya linear, aturan titik tengah langsung memberi hasil eksak.',
    value: (t, k) => 10 + 0.3 * k * t * t,
    rate: (t, k) => 0.6 * k * t,
    integral: (t, k) => 0.3 * k * t * t,
  },
  {
    id: 'exp',
    label: 'Eksponensial',
    summary: '80e^(−kt/6)',
    formulaTex: r`m(t) = 80e^{-kt/6}`,
    rateTex: r`\frac{dm}{dt} = -\frac{40k}{3}e^{-kt/6}`,
    deltaTex: r`\Delta m(t) = \int_0^t \dot m(\tau)\,d\tau = 80\left(e^{-kt/6} - 1\right)`,
    noteDerivative:
      'Karena kurva eksponensial meluruh, lajunya selalu negatif dan makin mendekati nol saat massa menyusut.',
    noteIntegral:
      'Kurva eksponensial selalu negatif, sehingga integralnya negatif: massa terus berkurang dari massa awal menuju nol.',
    value: (t, k) => 80 * Math.exp((-k * t) / 6),
    rate: (t, k) => (-(40 * k) / 3) * Math.exp((-k * t) / 6),
    integral: (t, k) => 80 * (Math.exp((-k * t) / 6) - 1),
  },
];

/** @type {CurveId[]} */
export const CURVE_IDS = CURVES.map((curve) => curve.id);

/**
 * @param {string | null | undefined} id
 * @returns {Curve}
 */
export function getCurve(id) {
  return CURVES.find((curve) => curve.id === id) || CURVES[0];
}

/**
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Tanda numerik dengan toleransi kecil; 1 = naik/positif, 0 = datar, -1 = turun/negatif.
 * @param {number} value
 * @param {number} [eps]
 * @returns {-1 | 0 | 1}
 */
export function signOf(value, eps = SIGN_EPSILON) {
  if (!Number.isFinite(value)) return 0;
  if (value > eps) return 1;
  if (value < -eps) return -1;
  return 0;
}

/**
 * Laju rata-rata (kemiringan garis sekan) pada selang [t, t + dt].
 * @param {Curve} curve
 * @param {number} k
 * @param {number} t
 * @param {number} dt
 * @returns {number}
 */
export function secantRate(curve, k, t, dt) {
  return (curve.value(t + dt, k) - curve.value(t, k)) / dt;
}

/** @type {{ id: RiemannMethod, label: string }[]} */
export const RIEMANN_METHODS = [
  { id: 'left', label: 'Kiri' },
  { id: 'mid', label: 'Tengah' },
  { id: 'right', label: 'Kanan' },
];

/**
 * @param {string | null | undefined} method
 * @returns {string}
 */
export function getMethodLabel(method) {
  return (RIEMANN_METHODS.find((item) => item.id === method) || RIEMANN_METHODS[1]).label;
}

/**
 * @typedef {Object} RiemannRect
 * @property {number} index
 * @property {number} x0
 * @property {number} x1
 * @property {number} sample titik sampel t_i*
 * @property {number} dx lebar balok Δt
 * @property {number} height tinggi balok = ṁ(t_i*)
 * @property {number} area luas bertanda = height * dx
 */

/**
 * Balok-balok jumlah Riemann untuk ∫ₐᵇ rate(τ) dτ dengan N balok sama lebar.
 * @param {Curve} curve
 * @param {number} k
 * @param {number} a
 * @param {number} b
 * @param {number} n
 * @param {RiemannMethod} [method]
 * @returns {RiemannRect[]}
 */
export function riemannRects(curve, k, a, b, n, method = 'mid') {
  const count = Math.max(1, Math.round(Number(n) || 1));
  const dx = (b - a) / count;
  /** @type {RiemannRect[]} */
  const rects = [];
  for (let i = 0; i < count; i += 1) {
    const x0 = a + i * dx;
    const x1 = x0 + dx;
    const sample = method === 'left' ? x0 : method === 'right' ? x1 : x0 + dx / 2;
    const height = curve.rate(sample, k);
    rects.push({ index: i, x0, x1, sample, dx, height, area: height * dx });
  }
  return rects;
}

/**
 * Jumlah Riemann (kg) untuk ∫ₐᵇ rate(τ) dτ.
 * @param {Curve} curve
 * @param {number} k
 * @param {number} a
 * @param {number} b
 * @param {number} n
 * @param {RiemannMethod} [method]
 * @returns {number}
 */
export function riemannSum(curve, k, a, b, n, method = 'mid') {
  return riemannRects(curve, k, a, b, n, method).reduce((total, rect) => total + rect.area, 0);
}

/**
 * Skala sumbu "rapi": batas bawah/atas dibulatkan ke kelipatan langkah 1–2–2,5–5–10.
 * @param {number} min
 * @param {number} max
 * @param {number} [count] perkiraan jumlah tick
 * @returns {{ min: number, max: number, step: number, ticks: number[] }}
 */
export function niceScale(min, max, count = 5) {
  let lo = Number(min);
  let hi = Number(max);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    return { min: 0, max: 1, step: 0.25, ticks: [0, 0.25, 0.5, 0.75, 1] };
  }
  if (lo > hi) [lo, hi] = [hi, lo];
  if (hi - lo < 1e-12) {
    const pad = Math.max(Math.abs(lo) * 0.2, 0.5);
    lo -= pad;
    hi += pad;
  }
  const target = Math.max(1, Math.round(count) - 1);
  const rawStep = (hi - lo) / target;
  const mag = 10 ** Math.floor(Math.log10(rawStep));
  const norm = rawStep / mag;
  let mult;
  if (norm <= 1) mult = 1;
  else if (norm <= 2) mult = 2;
  else if (norm <= 2.5) mult = 2.5;
  else if (norm <= 5) mult = 5;
  else mult = 10;
  const step = mult * mag;
  const niceMin = Math.floor(lo / step + 1e-9) * step;
  const niceMax = Math.ceil(hi / step - 1e-9) * step;
  const steps = Math.max(1, Math.round((niceMax - niceMin) / step));
  /** @type {number[]} */
  const ticks = [];
  for (let i = 0; i <= steps; i += 1) ticks.push(Number((niceMin + i * step).toFixed(10)));
  return {
    min: Number(niceMin.toFixed(10)),
    max: Number(niceMax.toFixed(10)),
    step: Number(step.toFixed(10)),
    ticks,
  };
}

/**
 * Nilai minimum & maksimum sebuah fungsi kurva pada domain 0..12.
 * @param {Curve} curve
 * @param {number} k
 * @param {'value' | 'rate' | 'integral'} [fnName]
 * @param {number} [samples]
 * @returns {{ min: number, max: number }}
 */
export function rangeOverDomain(curve, k, fnName = 'value', samples = 240) {
  const fn = curve[fnName];
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i <= samples; i += 1) {
    const t = (DOMAIN_MAX * i) / samples;
    const v = fn(t, k);
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max };
}

/**
 * Sampel fungsi untuk grafik Chart.js: array { x, y } berurutan.
 * @param {(x: number) => number} fn
 * @param {number} [count] jumlah segmen (titik = count + 1)
 * @param {number} [from]
 * @param {number} [to]
 * @returns {{ x: number, y: number }[]}
 */
export function sampleFunction(fn, count = 120, from = 0, to = DOMAIN_MAX) {
  const n = Math.max(1, Math.round(count));
  /** @type {{ x: number, y: number }[]} */
  const points = [];
  for (let i = 0; i <= n; i += 1) {
    const x = from + ((to - from) * i) / n;
    points.push({ x, y: fn(x) });
  }
  return points;
}

/**
 * Easing ringan untuk transisi kanvas: ease-out cubic, menerima progres 0..1.
 * @param {number} progress
 * @returns {number}
 */
export function easeOutCubic(progress) {
  const u = clamp(Number(progress) || 0, 0, 1);
  return 1 - (1 - u) ** 3;
}

/**
 * Interpolasi linear dengan easing tipis; dipakai untuk nilai tampilan kanvas.
 * @param {number} from
 * @param {number} to
 * @param {number} progress 0..1
 * @returns {number}
 */
export function easedInterpolate(from, to, progress) {
  return from + (to - from) * easeOutCubic(progress);
}
