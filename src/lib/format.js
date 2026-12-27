/**
 * Format angka Indonesia: koma desimal, minus tipografis (U+2212) untuk tampilan,
 * dan notasi `{,}` untuk angka di dalam TeX agar spasi setelah koma tidak melebar.
 */

/**
 * @param {number} value
 * @param {number} digits
 * @returns {string}
 */
function fixedDisplay(value, digits) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '—';
  const roundedAbs = Number(Math.abs(n).toFixed(digits));
  const sign = n < 0 && roundedAbs !== 0 ? '−' : '';
  return sign + Math.abs(n).toFixed(digits).replace('.', ',');
}

/**
 * @param {number} value
 * @param {number} digits
 * @returns {string}
 */
function fixedTex(value, digits) {
  const n = Number(value);
  if (!Number.isFinite(n)) return '0';
  const roundedAbs = Number(Math.abs(n).toFixed(digits));
  const sign = n < 0 && roundedAbs !== 0 ? '-' : '';
  return sign + Math.abs(n).toFixed(digits).replace('.', '{,}');
}

/** @param {number} x */
export function fmt1(x) {
  return fixedDisplay(x, 1);
}

/** @param {number} x */
export function fmt2(x) {
  return fixedDisplay(x, 2);
}

/** @param {number} x */
export function fmt3(x) {
  return fixedDisplay(x, 3);
}

/** @param {number} x */
export function fmtSigned1(x) {
  const n = Number(x);
  const body = fixedDisplay(n, 1);
  if (!Number.isFinite(n) || Number(Math.abs(n).toFixed(1)) === 0) return body;
  return n > 0 ? `+${body}` : body;
}

/** @param {number} x */
export function fmtSigned2(x) {
  const n = Number(x);
  const body = fixedDisplay(n, 2);
  if (!Number.isFinite(n) || Number(Math.abs(n).toFixed(2)) === 0) return body;
  return n > 0 ? `+${body}` : body;
}

/**
 * Angka ringkas untuk label sumbu: desimal secukupnya, tanpa nol ekor.
 * @param {number} x
 * @returns {string}
 */
export function fmtCompact(x) {
  const n = Number(x);
  if (!Number.isFinite(n)) return '—';
  const abs = Math.abs(n);
  if (abs < 1e-9) return '0';
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : 2;
  let s = fixedDisplay(n, digits);
  if (s.includes(',')) s = s.replace(/,?0+$/, '');
  return s === '−' ? '0' : s;
}

/** @param {number} x */
export function fmtTex1(x) {
  return fixedTex(x, 1);
}

/** @param {number} x */
export function fmtTex2(x) {
  return fixedTex(x, 2);
}

/** @param {number} x */
export function fmtTex3(x) {
  return fixedTex(x, 3);
}
