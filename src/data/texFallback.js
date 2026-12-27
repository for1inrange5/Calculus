/**
 * Fallback HTML/CSS untuk notasi matematika bila KaTeX gagal merender.
 * Tabel kecil berisi rumus paling sering dipakai; rumus lain ditampilkan
 * sebagai teks TeX mentah yang aman (di-escape).
 */

const FRAC = (num, den) =>
  `<span class="tf-frac"><span class="tf-num">${num}</span><span class="tf-den">${den}</span></span>`;

/** @type {Record<string, string>} */
export const TEX_FALLBACK_TABLE = {
  '\\frac{\\Delta m}{\\Delta t}': FRAC('Δm', 'Δt'),
  '\\frac{dm}{dt}': FRAC('dm', 'dt'),
  '\\frac{dV_{CV}}{dt}': FRAC('dV<sub>CV</sub>', 'dt'),
  '\\frac{dm_{CV}}{dt}': FRAC('dm<sub>CV</sub>', 'dt'),
  '\\frac{\\Delta m}{\\Delta t} = \\frac{m(t+\\Delta t) - m(t)}{\\Delta t}': `${FRAC('Δm', 'Δt')} = ${FRAC('m(t + Δt) − m(t)', 'Δt')}`,
  'm(t)': 'm(t)',
  'm = m(t)': 'm = m(t)',
  '\\int \\dot m\\,dt': '∫ ṁ dt',
  '\\frac{dm}{dt} = \\dot m': `${FRAC('dm', 'dt')} = ṁ`,
};

/**
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * @param {string} tex
 * @param {boolean} [display]
 * @returns {string} HTML siap pakai (aman karena tabel internal atau hasil escape)
 */
export function texFallbackHtml(tex, display = false) {
  const key = String(tex ?? '').trim();
  const mapped = TEX_FALLBACK_TABLE[key];
  const inner = mapped || `<code class="tf-raw">${escapeHtml(key)}</code>`;
  return display ? `<div class="tf-display">${inner}</div>` : `<span class="tf-inline">${inner}</span>`;
}
