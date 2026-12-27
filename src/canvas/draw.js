/**
 * Primitif gambar Canvas 2D untuk Laboratorium Grafik.
 * Semua koordinat dalam piksel logis (CSS px); DPR dibatasi maksimal 2.
 */

export const PALETTE = {
  bgDeep: '#0f0f10',
  bgStage: '#111113',
  bgPage: '#141415',
  bgCard: '#19191b',
  bgRaised: '#232325',
  ink: '#ededed',
  inkSoft: '#a1a1a6',
  inkDim: '#85858b',
  accent: '#38bdf8',
  pos: '#4cc38a',
  neg: '#e5484d',
  amber: '#d99b26',
  grid: 'rgba(237, 237, 237, 0.055)',
  gridStrong: 'rgba(237, 237, 237, 0.10)',
  axis: 'rgba(237, 237, 237, 0.16)',
  hairline: 'rgba(237, 237, 237, 0.08)',
  hairlineStrong: 'rgba(237, 237, 237, 0.14)',
  zero: 'rgba(237, 237, 237, 0.52)',
};

export const FONT_SANS = '"IBM Plex Sans", system-ui, sans-serif';
export const FONT_MONO = '"IBM Plex Mono", ui-monospace, monospace';

/**
 * Menyiapkan canvas dengan DPR maksimal 2 lalu mengisi latar.
 * @param {HTMLCanvasElement} canvas
 * @param {number} width lebar logis (CSS px)
 * @param {number} height tinggi logis (CSS px)
 * @returns {CanvasRenderingContext2D | null}
 */
export function prepareCanvas(canvas, width, height) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
  const pixelW = Math.max(1, Math.round(width * dpr));
  const pixelH = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== pixelW) canvas.width = pixelW;
  if (canvas.height !== pixelH) canvas.height = pixelH;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = PALETTE.bgStage;
  ctx.fillRect(0, 0, width, height);
  return ctx;
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {number} r
 */
export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.arcTo(x + w, y, x + w, y + radius, radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  ctx.lineTo(x + radius, y + h);
  ctx.arcTo(x, y + h, x, y + h - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {number} r
 * @param {string} fill
 */
export function fillRoundRect(ctx, x, y, w, h, r, fill) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {number} r
 * @param {string} stroke
 * @param {number} [lineWidth]
 */
export function strokeRoundRect(ctx, x, y, w, h, r, stroke, lineWidth = 1) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

/**
 * @typedef {Object} LineOptions
 * @property {string} [stroke]
 * @property {number} [width]
 * @property {number[] | null} [dash]
 * @property {number} [alpha]
 */

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @param {LineOptions} [opts]
 */
export function drawLine(ctx, x1, y1, x2, y2, opts = {}) {
  const { stroke = PALETTE.ink, width = 1, dash = null, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ x: number, y: number }[]} points
 * @param {LineOptions} [opts]
 */
export function strokePolyline(ctx, points, opts = {}) {
  if (!points || points.length < 2) return;
  const { stroke = PALETTE.ink, width = 1, dash = null, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.stroke();
  ctx.restore();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ x: number, y: number }[]} points
 * @param {string} fill
 * @param {number} [alpha]
 */
export function fillPolygon(ctx, points, fill, alpha = 1) {
  if (!points || points.length < 3) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} r
 * @param {{ fill?: string, stroke?: string, strokeWidth?: number }} [opts]
 */
export function drawDot(ctx, x, y, r, opts = {}) {
  const { fill = PALETTE.accent, stroke = PALETTE.bgDeep, strokeWidth = 2 } = opts;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (strokeWidth > 0) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * @typedef {Object} TextOptions
 * @property {string} [font]
 * @property {number} [size]
 * @property {string} [weight]
 * @property {string} [color]
 * @property {CanvasTextAlign} [align]
 * @property {CanvasTextBaseline} [baseline]
 * @property {number} [alpha]
 */

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} str
 * @param {number} x
 * @param {number} y
 * @param {TextOptions} [opts]
 */
export function drawText(ctx, str, x, y, opts = {}) {
  const {
    font = FONT_MONO,
    size = 10,
    weight = '400',
    color = PALETTE.inkDim,
    align = 'left',
    baseline = 'alphabetic',
    alpha = 1,
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
  ctx.restore();
}

/**
 * @typedef {Object} PillOptions
 * @property {number} [fontSize]
 * @property {number} [padX]
 * @property {number} [height]
 * @property {string} [bg]
 * @property {string} [border]
 * @property {string} [color]
 * @property {string} [font]
 * @property {string} [weight]
 */

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} str
 * @param {PillOptions} [opts]
 * @returns {{ w: number, h: number, padX: number, fontSize: number, height: number }}
 */
export function pillMetrics(ctx, str, opts = {}) {
  const { fontSize = 11, padX = 8, height = 24, font = FONT_MONO, weight = '500' } = opts;
  ctx.save();
  ctx.font = `${weight} ${fontSize}px ${font}`;
  const textWidth = ctx.measureText(str).width;
  ctx.restore();
  return { w: Math.ceil(textWidth) + padX * 2, h: height, padX, fontSize, height };
}

/**
 * Menggambar pill label (tag ringkasan / label sumbu) dan mengembalikan kotaknya.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {string} str
 * @param {PillOptions} [opts]
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function drawPill(ctx, x, y, str, opts = {}) {
  const {
    fontSize = 11,
    padX = 8,
    height = 24,
    bg = 'rgba(25, 25, 27, 0.94)',
    border = PALETTE.hairlineStrong,
    color = PALETTE.inkSoft,
    font = FONT_MONO,
    weight = '500',
  } = opts;
  const metrics = pillMetrics(ctx, str, { fontSize, padX, height, font, weight });
  const w = metrics.w;
  fillRoundRect(ctx, x, y, w, height, 6, bg);
  strokeRoundRect(ctx, x, y, w, height, 6, border, 1);
  drawText(ctx, str, x + padX, y + height / 2 + 0.5, {
    font,
    size: fontSize,
    weight,
    color,
    baseline: 'middle',
  });
  return { x, y, w, h: height };
}

/**
 * Memotong segmen garis ke dalam persegi panjang (algoritma Liang–Barsky).
 * @param {number} ax
 * @param {number} ay
 * @param {number} bx
 * @param {number} by
 * @param {number} xmin
 * @param {number} ymin
 * @param {number} xmax
 * @param {number} ymax
 * @returns {{ x: number, y: number }[] | null}
 */
export function clipSegment(ax, ay, bx, by, xmin, ymin, xmax, ymax) {
  let t0 = 0;
  let t1 = 1;
  const dx = bx - ax;
  const dy = by - ay;
  const p = [-dx, dx, -dy, dy];
  const q = [ax - xmin, xmax - ax, ay - ymin, ymax - ay];
  for (let i = 0; i < 4; i += 1) {
    if (p[i] === 0) {
      if (q[i] < 0) return null;
    } else {
      const r = q[i] / p[i];
      if (p[i] < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [
    { x: ax + t0 * dx, y: ay + t0 * dy },
    { x: ax + t1 * dx, y: ay + t1 * dy },
  ];
}

/**
 * Memaskan posisi tooltip di dalam kotak.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clampNumber(value, min, max) {
  if (max < min) return min;
  return Math.min(max, Math.max(min, value));
}
