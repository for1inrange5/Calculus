/**
 * Routing berbasis hash + serialisasi state Laboratorium Grafik.
 *
 * Contoh hash yang didukung:
 *   #bab-0 ... #bab-9
 *   #lab?mode=integral&curve=quad&n=12&method=mid
 *   #lab?mode=derivative&curve=wave&t=2&dt=1&k=1
 */

import { CURVES, RIEMANN_METHODS, clamp } from '../math/calculus.js';

export const CHAPTER_COUNT = 10;

/** @typedef {{ curveId: string, t: number, dt: number, k: number, labels: boolean }} DerivativeState */
/** @typedef {{ curveId: string, t: number, k: number, n: number, method: 'left'|'mid'|'right', labels: boolean }} IntegralState */
/** @typedef {{ mode: 'derivative'|'integral', derivative: DerivativeState, integral: IntegralState }} LabState */

/** @returns {DerivativeState} */
export function defaultDerivative() {
  return { curveId: 'wave', t: 2, dt: 1, k: 1, labels: true };
}

/** @returns {IntegralState} */
export function defaultIntegral() {
  return { curveId: 'wave', t: 8, k: 1, n: 12, method: 'mid', labels: true };
}

/** @returns {LabState} */
export function defaultLab() {
  return {
    mode: 'derivative',
    derivative: defaultDerivative(),
    integral: defaultIntegral(),
  };
}

/**
 * @param {unknown} value
 * @param {string} fallback
 * @returns {string}
 */
function sanitizeCurve(value, fallback) {
  const id = String(value ?? '');
  return CURVES.some((curve) => curve.id === id) ? id : fallback;
}

/**
 * @param {unknown} value
 * @param {'left'|'mid'|'right'} fallback
 * @returns {'left'|'mid'|'right'}
 */
function sanitizeMethod(value, fallback) {
  const id = String(value ?? '');
  return RIEMANN_METHODS.some((item) => item.id === id) ? /** @type {'left'|'mid'|'right'} */ (id) : fallback;
}

/**
 * @param {unknown} value
 * @param {boolean} fallback
 * @returns {boolean}
 */
function sanitizeLabels(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  const text = String(value).toLowerCase();
  if (text === '0' || text === 'false' || text === 'off' || text === 'no') return false;
  if (text === '1' || text === 'true' || text === 'on' || text === 'yes') return true;
  return fallback;
}

/**
 * @param {unknown} value
 * @param {number} fallback
 * @param {number} min
 * @param {number} max
 * @param {number} step
 * @returns {number}
 */
function quantize(value, fallback, min, max, step) {
  const n = Number(value);
  if (value === undefined || value === null || value === '' || !Number.isFinite(n)) return fallback;
  const clamped = clamp(n, min, max);
  const snapped = Math.round(clamped / step) * step;
  return Number(clamp(snapped, min, max).toFixed(2));
}

/**
 * @param {unknown} value
 * @param {number} fallback
 * @returns {number}
 */
function sanitizeN(value, fallback) {
  const n = Number(value);
  if (value === undefined || value === null || value === '' || !Number.isFinite(n)) return fallback;
  return clamp(Math.round(n), 2, 64);
}

/**
 * @param {Partial<Record<string, unknown>>} input
 * @returns {DerivativeState}
 */
function sanitizeDerivative(input) {
  const base = defaultDerivative();
  return {
    curveId: sanitizeCurve(input.curveId, base.curveId),
    t: quantize(input.t, base.t, 0, 8, 0.05),
    dt: quantize(input.dt, base.dt, 0.05, 4, 0.05),
    k: quantize(input.k, base.k, 0.2, 2, 0.05),
    labels: sanitizeLabels(input.labels, base.labels),
  };
}

/**
 * @param {Partial<Record<string, unknown>>} input
 * @returns {IntegralState}
 */
function sanitizeIntegral(input) {
  const base = defaultIntegral();
  return {
    curveId: sanitizeCurve(input.curveId, base.curveId),
    t: quantize(input.t, base.t, 0.5, 12, 0.05),
    k: quantize(input.k, base.k, 0.2, 2, 0.05),
    n: sanitizeN(input.n, base.n),
    method: sanitizeMethod(input.method, base.method),
    labels: sanitizeLabels(input.labels, base.labels),
  };
}

/**
 * @param {unknown} hash
 * @returns {LabState}
 */
export function parseLabHash(hash) {
  const lab = defaultLab();
  const text = String(hash || '');
  const queryIndex = text.indexOf('?');
  if (queryIndex === -1) return lab;
  const params = new URLSearchParams(text.slice(queryIndex + 1));
  const mode = params.get('mode') === 'integral' ? 'integral' : 'derivative';
  lab.mode = mode;

  if (mode === 'integral') {
    lab.integral = sanitizeIntegral({
      curveId: params.get('curve'),
      t: params.get('t'),
      k: params.get('k'),
      n: params.get('n'),
      method: params.get('method'),
      labels: params.get('labels'),
    });
  } else {
    lab.derivative = sanitizeDerivative({
      curveId: params.get('curve'),
      t: params.get('t'),
      dt: params.get('dt'),
      k: params.get('k'),
      labels: params.get('labels'),
    });
  }
  return lab;
}

/**
 * @param {number} value
 * @returns {string}
 */
function urlNumber(value) {
  return String(Number(Number(value).toFixed(2)));
}

/**
 * @param {LabState} lab
 * @returns {string}
 */
export function serializeLab(lab) {
  const params = new URLSearchParams();
  const mode = lab.mode === 'integral' ? 'integral' : 'derivative';
  params.set('mode', mode);
  if (mode === 'integral') {
    const state = lab.integral;
    params.set('curve', state.curveId);
    params.set('t', urlNumber(state.t));
    params.set('k', urlNumber(state.k));
    params.set('n', String(state.n));
    params.set('method', state.method);
    if (!state.labels) params.set('labels', '0');
  } else {
    const state = lab.derivative;
    params.set('curve', state.curveId);
    params.set('t', urlNumber(state.t));
    params.set('dt', urlNumber(state.dt));
    params.set('k', urlNumber(state.k));
    if (!state.labels) params.set('labels', '0');
  }
  return `#lab?${params.toString()}`;
}

/**
 * @param {unknown} hash
 * @returns {{ type: 'chapter', id: number } | ({ type: 'lab' } & LabState)}
 */
export function parseRoute(hash) {
  const raw = String(hash || '').replace(/^#/, '');
  if (raw === 'lab' || raw.startsWith('lab?')) {
    return { type: 'lab', ...parseLabHash(`#${raw}`) };
  }
  const match = /^bab-(\d+)$/.exec(raw);
  if (match) {
    const id = Number(match[1]);
    if (Number.isInteger(id) && id >= 0 && id < CHAPTER_COUNT) return { type: 'chapter', id };
  }
  return { type: 'chapter', id: 0 };
}

/**
 * Membuat href laboratorium dari preset parsial untuk tombol "Coba di grafik".
 * @param {{ mode?: 'derivative'|'integral', curveId?: string, t?: number, dt?: number, k?: number, n?: number, method?: string, labels?: boolean }} [preset]
 * @returns {string}
 */
export function buildLabHref(preset = {}) {
  const lab = defaultLab();
  const mode = preset.mode === 'integral' ? 'integral' : 'derivative';
  lab.mode = mode;
  if (mode === 'integral') {
    lab.integral = sanitizeIntegral({
      curveId: preset.curveId,
      t: preset.t,
      k: preset.k,
      n: preset.n,
      method: preset.method,
      labels: preset.labels,
    });
  } else {
    lab.derivative = sanitizeDerivative({
      curveId: preset.curveId,
      t: preset.t,
      dt: preset.dt,
      k: preset.k,
      labels: preset.labels,
    });
  }
  return serializeLab(lab);
}

/**
 * @param {number} id
 * @returns {string}
 */
export function chapterHref(id) {
  return `#bab-${id}`;
}
