/**
 * Adegan kanvas untuk dua mode Laboratorium Grafik:
 *   - drawDerivativeScene: kurva m(t), sekan, singgung, segitiga Δt/Δm, tangki mini.
 *   - drawIntegralScene:   kurva laju ṁ(t), luas bertanda, balok Riemann, batas t, tangki mini.
 *
 * Setiap fungsi menggambar ke ctx (koordinat logis CSS px) dan mengembalikan
 * daftar region hover { regions } yang dipakai oleh inspect.js / LabCanvas.
 */

import {
  DOMAIN_MAX,
  getCurve,
  niceScale,
  rangeOverDomain,
  riemannRects,
  signOf,
  getMethodLabel,
} from '../math/calculus.js';
import { fmt2, fmt3, fmtCompact, fmtSigned2 } from '../lib/format.js';
import {
  PALETTE,
  FONT_MONO,
  clipSegment,
  drawLine,
  drawPill,
  drawText,
  fillPolygon,
  fillRoundRect,
  pillMetrics,
  roundRectPath,
  strokePolyline,
  strokeRoundRect,
  drawDot,
  clampNumber,
} from './draw.js';

const X_TICKS = [0, 2, 4, 6, 8, 10, 12];
const TAG_H = 24;
const TAG_GAP_X = 8;
const TAG_GAP_Y = 6;
const TANK_MIN_WIDTH = 560;
const TANK_WIDTH = 54;

/**
 * Menata pill ringkasan di bagian atas kanvas; membungkus ke baris baru bila perlu.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ id: string, text: string }[]} items
 * @param {number} width
 */
function layoutTags(ctx, items, width) {
  let x = 12;
  let y = 8;
  for (const item of items) {
    const metrics = pillMetrics(ctx, item.text, { fontSize: 11, height: TAG_H, padX: 8 });
    if (x + metrics.w > width - 12 && x > 12) {
      x = 12;
      y += TAG_H + TAG_GAP_Y;
    }
    item.x = x;
    item.y = y;
    item.w = metrics.w;
    item.h = TAG_H;
    x += metrics.w + TAG_GAP_X;
  }
  return { bottom: items.length ? y + TAG_H : 0 };
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {{ id: string, text: string }[]} tagItems
 * @param {boolean} labels
 * @param {boolean} hasTank
 */
function computeLayout(ctx, width, height, tagItems, labels, hasTank) {
  const tagLayout = layoutTags(ctx, labels ? tagItems : [], width);
  const padL = 46;
  const padR = hasTank ? 142 : 14;
  const padB = 36;
  const plotTop = (tagLayout.bottom ? tagLayout.bottom + 14 : 12) + (labels ? 18 : 4);
  return {
    plot: { x0: padL, x1: width - padR, y0: plotTop, y1: height - padB },
  };
}

/**
 * @param {{ x0: number, x1: number, y0: number, y1: number }} plot
 * @param {{ min: number, max: number }} yScale
 */
function makeMappers(plot, yScale) {
  return {
    sx: (t) => plot.x0 + (t / DOMAIN_MAX) * (plot.x1 - plot.x0),
    sy: (v) => plot.y1 - ((v - yScale.min) / (yScale.max - yScale.min)) * (plot.y1 - plot.y0),
  };
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ plot: { x0: number, x1: number, y0: number, y1: number } }} layout
 * @param {number[]} xTicks
 * @param {{ ticks: number[] }} yScale
 * @param {{ labels: boolean, yTitle: string, sx: (t: number) => number, sy: (v: number) => number }} opts
 */
function drawPlotFrame(ctx, layout, xTicks, yScale, opts) {
  const { plot } = layout;
  const { labels, yTitle, sx, sy } = opts;

  for (const tick of yScale.ticks) {
    const y = sy(tick);
    if (y < plot.y0 - 0.5 || y > plot.y1 + 0.5) continue;
    drawLine(ctx, plot.x0, y, plot.x1, y, { stroke: PALETTE.grid, width: 1 });
    drawText(ctx, fmtCompact(tick), plot.x0 - 8, y + 3.5, {
      font: FONT_MONO,
      size: 10,
      color: PALETTE.inkDim,
      align: 'right',
    });
  }

  for (const tick of xTicks) {
    const x = sx(tick);
    drawLine(ctx, x, plot.y0, x, plot.y1, { stroke: PALETTE.grid, width: 1 });
    drawText(ctx, String(tick), x, plot.y1 + 16, {
      font: FONT_MONO,
      size: 10,
      color: PALETTE.inkDim,
      align: 'center',
    });
  }

  drawLine(ctx, plot.x0, plot.y0, plot.x0, plot.y1, { stroke: PALETTE.axis, width: 1 });
  drawLine(ctx, plot.x0, plot.y1, plot.x1, plot.y1, { stroke: PALETTE.axis, width: 1 });

  if (labels) {
    drawText(ctx, yTitle, plot.x0, plot.y0 - 10, {
      font: FONT_MONO,
      size: 10,
      weight: '500',
      color: PALETTE.inkDim,
    });
    drawText(ctx, 't (s)', (plot.x0 + plot.x1) / 2, plot.y1 + 30, {
      font: FONT_MONO,
      size: 10,
      weight: '500',
      color: PALETTE.inkDim,
      align: 'center',
    });
  }
}

/**
 * @typedef {Object} TankOptions
 * @property {number} x
 * @property {number} top
 * @property {number} bottom
 * @property {number} maxValue
 * @property {number} value
 * @property {number | null} baseline
 * @property {string} color
 * @property {boolean} labels
 * @property {boolean} highlight
 * @property {number | null} delta
 */

/**
 * Tangki mini statis: tinggi fluida = nilai, warna permukaan = tanda laju/perubahan.
 * @param {CanvasRenderingContext2D} ctx
 * @param {TankOptions} opts
 */
function drawTank(ctx, opts) {
  const { x, top, bottom, maxValue, value, baseline, color, labels, highlight, delta } = opts;
  const w = TANK_WIDTH;
  const h = bottom - top;
  const frac = clampNumber(value / maxValue, 0, 1);
  const levelY = bottom - frac * h;
  const baseY = baseline == null ? null : bottom - clampNumber(baseline / maxValue, 0, 1) * h;

  fillRoundRect(ctx, x, top, w, h, 8, PALETTE.bgDeep);

  ctx.save();
  roundRectPath(ctx, x, top, w, h, 8);
  ctx.clip();
  // Fluida dasar: dari 0 sampai nilai saat ini.
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = color;
  ctx.fillRect(x, levelY, w, bottom - levelY);
  // Pita selisih terhadap acuan m0 (khusus mode integral).
  if (baseY != null) {
    ctx.globalAlpha = 0.34;
    ctx.fillRect(x, Math.min(baseY, levelY), w, Math.abs(levelY - baseY));
  }
  ctx.restore();

  // Garis permukaan fluida.
  if (frac > 0.004) {
    drawLine(ctx, x + 2, levelY, x + w - 2, levelY, { stroke: color, width: 3 });
  }

  // Garis acuan m0 putus-putus (kuning) + label.
  if (baseY != null) {
    drawLine(ctx, x - 4, baseY, x + w + 4, baseY, {
      stroke: PALETTE.amber,
      width: 1.4,
      dash: [4, 4],
    });
    if (labels) {
      drawText(ctx, 'm₀', x + w + 7, baseY + 3.5, {
        font: FONT_MONO,
        size: 10,
        weight: '500',
        color: PALETTE.amber,
      });
    }
  }

  strokeRoundRect(
    ctx,
    x,
    top,
    w,
    h,
    8,
    highlight ? 'rgba(237, 237, 237, 0.5)' : PALETTE.hairlineStrong,
    highlight ? 2 : 1.5,
  );

  if (labels) {
    const cx = x + w / 2;
    drawText(ctx, 'Tangki', cx, top - 8, {
      font: FONT_MONO,
      size: 10,
      weight: '500',
      color: PALETTE.inkDim,
      align: 'center',
    });
    if (delta == null) {
      drawText(ctx, 'm(t)', cx, bottom + 17, {
        font: FONT_MONO,
        size: 10,
        color: PALETTE.inkDim,
        align: 'center',
      });
      drawText(ctx, `${fmt2(value)} kg`, cx, bottom + 32, {
        font: FONT_MONO,
        size: 11,
        weight: '500',
        color: color,
        align: 'center',
      });
    } else {
      drawText(ctx, `m(t) = ${fmt2(value)} kg`, cx, bottom + 17, {
        font: FONT_MONO,
        size: 10,
        color: PALETTE.inkSoft,
        align: 'center',
      });
      drawText(ctx, `Δm = ${fmtSigned2(delta)} kg`, cx, bottom + 32, {
        font: FONT_MONO,
        size: 10,
        weight: '500',
        color,
        align: 'center',
      });
    }
  }
}

/**
 * Membuat region kotak untuk area tangki mini.
 * @param {{ x0: number, x1: number, y0: number, y1: number }} plot
 * @param {number} width
 * @param {number} height
 * @param {number} top
 * @param {number} bottom
 */
function tankRect(plot, width, height, top, bottom) {
  const x = plot.x1 + 8;
  const y = Math.max(2, top - 18);
  const yEnd = Math.min(height - 2, bottom + 38);
  return { x, y, w: width - x - 4, h: yEnd - y };
}

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ id: string, x: number, y: number, w: number, h: number, title: string, text: string }[]} items
 * @param {string | null} highlightId
 * @param {import('./inspect.js').HitRegion[]} regions
 */
function drawTags(ctx, items, highlightId, regions) {
  for (const item of items) {
    const highlighted = highlightId === item.id;
    drawPill(ctx, item.x, item.y, item.text, {
      font: FONT_MONO,
      fontSize: 11,
      height: TAG_H,
      padX: 8,
      bg: highlighted ? '#26262a' : 'rgba(25, 25, 27, 0.94)',
      border: highlighted ? 'rgba(237, 237, 237, 0.42)' : PALETTE.hairlineStrong,
      color: highlighted ? PALETTE.ink : PALETTE.inkSoft,
    });
    regions.push({
      id: item.id,
      kind: 'rect',
      rect: { x: item.x, y: item.y, w: item.w, h: item.h },
      priority: 45,
      title: item.title,
      text: item.body,
    });
  }
}

/**
 * Menghitung kotak chip teks (x, y adalah titik jangkar sesuai align; y = pusat vertikal).
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {{ align?: 'left' | 'center' | 'right', size?: number, padX?: number, height?: number }} [opts]
 */
function chipBox(ctx, text, x, y, opts = {}) {
  const { align = 'left', size = 10, padX = 6, height = 19 } = opts;
  ctx.save();
  ctx.font = `500 ${size}px ${FONT_MONO}`;
  const tw = ctx.measureText(text).width;
  ctx.restore();
  const w = Math.ceil(tw) + padX * 2;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return { x: left, y: y - height / 2, w, h: height };
}

/**
 * @param {{ x: number, y: number, w: number, h: number }} a
 * @param {{ x: number, y: number, w: number, h: number }} b
 * @param {number} margin
 */
function boxesOverlap(a, b, margin = 3) {
  return !(
    a.x + a.w + margin < b.x ||
    b.x + b.w + margin < a.x ||
    a.y + a.h + margin < b.y ||
    b.y + b.h + margin < a.y
  );
}

/**
 * Menggambar chip teks (latar gelap tipis) agar label terbaca di atas kurva.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {{ x: number, y: number, w: number, h: number }} box
 * @param {{ color?: string, border?: string, bg?: string, size?: number }} [opts]
 */
function paintChip(ctx, text, box, opts = {}) {
  const {
    color = PALETTE.inkSoft,
    border = PALETTE.hairline,
    bg = 'rgba(17, 17, 19, 0.9)',
    size = 10,
  } = opts;
  fillRoundRect(ctx, box.x, box.y, box.w, box.h, 5, bg);
  if (border) strokeRoundRect(ctx, box.x, box.y, box.w, box.h, 5, border, 1);
  drawText(ctx, text, box.x + 6, box.y + box.h / 2 + 0.5, {
    font: FONT_MONO,
    size,
    weight: '500',
    color,
    baseline: 'middle',
  });
}

/**
 * Eksplorator Turunan (Mode A).
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {{ display: { curveId: string, k: number, t: number, dt: number }, labels: boolean, highlightId: string | null }} opts
 */
export function drawDerivativeScene(ctx, width, height, opts) {
  const { display, labels, highlightId } = opts;
  const curve = getCurve(display.curveId);
  const k = display.k;
  const t = display.t;
  const dt = display.dt;
  const m1 = curve.value(t, k);
  const m2 = curve.value(t + dt, k);
  const secant = (m2 - m1) / dt;
  const rate = curve.rate(t, k);
  const error = Math.abs(secant - rate);
  const hl = (id) => highlightId === id;

  const range = rangeOverDomain(curve, k, 'value');
  const pad = Math.max((range.max - range.min) * 0.03, 0.5);
  const yScale = niceScale(range.min - pad, range.max + pad, 4);

  const tagItems = [
    {
      id: 'tag-secant',
      text: `Δm/Δt = ${fmt2(secant)}`,
      title: 'Δm/Δt — laju rata-rata',
      body: `Laju rata-rata pada selang [t, t + Δt]: Δm/Δt = (${fmt2(m2)} − ${fmt2(m1)}) / ${fmt2(dt)} = ${fmt2(secant)} kg/s. Nilai ini adalah kemiringan garis sekan.`,
    },
    {
      id: 'tag-rate',
      text: `dm/dt = ${fmt2(rate)}`,
      title: 'dm/dt — laju sesaat',
      body: `Laju sesaat pada t = ${fmt2(t)} s: dm/dt = ${fmt2(rate)} kg/s. Nilai ini adalah kemiringan garis singgung di P₁.`,
    },
    {
      id: 'tag-error',
      text: `galat = ${fmt3(error)}`,
      title: 'Galat aproksimasi',
      body: `|Δm/Δt − dm/dt| = |${fmt2(secant)} − ${fmt2(rate)}| = ${fmt3(error)} kg/s. Makin kecil Δt, makin dekat laju rata-rata ke laju sesaat.`,
    },
  ];

  const hasTank = width >= TANK_MIN_WIDTH;
  const layout = computeLayout(ctx, width, height, tagItems, labels, hasTank);
  const { plot } = layout;
  const { sx, sy } = makeMappers(plot, yScale);
  const regions = [];

  drawPlotFrame(ctx, layout, X_TICKS, yScale, { labels, yTitle: 'm (kg)', sx, sy });

  const p1 = { x: sx(t), y: sy(m1) };
  const p2 = { x: sx(t + dt), y: sy(m2) };
  const corner = { x: p2.x, y: p1.y };

  // Segitiga siku-siku Δt / Δm.
  fillPolygon(ctx, [p1, corner, p2], PALETTE.amber, 0.08);
  const legs = [
    [p1, corner],
    [corner, p2],
  ];
  for (const [a, b] of legs) {
    if (Math.hypot(b.x - a.x, b.y - a.y) > 0.4) {
      drawLine(ctx, a.x, a.y, b.x, b.y, { stroke: PALETTE.amber, width: 1.5, alpha: 0.78 });
    }
  }
  // Penanda sudut siku-siku.
  const legH = Math.abs(corner.x - p1.x);
  const legV = Math.abs(p2.y - corner.y);
  if (legH > 12 && legV > 12) {
    const sxDir = Math.sign(p1.x - corner.x);
    const syDir = Math.sign(p2.y - corner.y);
    const s = 7;
    strokePolyline(
      ctx,
      [
        { x: corner.x + sxDir * s, y: corner.y },
        { x: corner.x + sxDir * s, y: corner.y + syDir * s },
        { x: corner.x, y: corner.y + syDir * s },
      ],
      { stroke: PALETTE.amber, width: 1, alpha: 0.55 },
    );
  }

  // Garis sekan (kuning putus-putus), diperpanjang secukupnya lalu dipotong ke area plot.
  const secA = Math.max(0, t - 1.6);
  const secB = Math.min(DOMAIN_MAX, t + dt + 1.6);
  const secantLine = clipSegment(
    sx(secA),
    sy(m1 + secant * (secA - t)),
    sx(secB),
    sy(m1 + secant * (secB - t)),
    plot.x0,
    plot.y0,
    plot.x1,
    plot.y1,
  );
  if (secantLine) {
    drawLine(ctx, secantLine[0].x, secantLine[0].y, secantLine[1].x, secantLine[1].y, {
      stroke: PALETTE.amber,
      width: hl('secant') ? 3 : 2,
      dash: [6, 5],
    });
    regions.push({
      id: 'secant',
      kind: 'poly',
      points: secantLine,
      priority: 20,
      title: 'Garis sekan — laju rata-rata',
      text: `Garis lurus yang menghubungkan P₁ dan P₂. Kemiringannya Δm/Δt = ${fmt2(secant)} kg/s, yaitu laju rata-rata massa selama selang Δt = ${fmt2(dt)} s.`,
    });
  }

  // Garis singgung (cyan solid).
  const tanA = Math.max(0, t - 2.4);
  const tanB = Math.min(DOMAIN_MAX, t + 2.4);
  const tangentLine = clipSegment(
    sx(tanA),
    sy(m1 + rate * (tanA - t)),
    sx(tanB),
    sy(m1 + rate * (tanB - t)),
    plot.x0,
    plot.y0,
    plot.x1,
    plot.y1,
  );
  if (tangentLine) {
    drawLine(ctx, tangentLine[0].x, tangentLine[0].y, tangentLine[1].x, tangentLine[1].y, {
      stroke: PALETTE.accent,
      width: hl('tangent') ? 3.2 : 2,
    });
    regions.push({
      id: 'tangent',
      kind: 'poly',
      points: tangentLine,
      priority: 22,
      title: 'Garis singgung — laju sesaat',
      text: `Garis yang menyentuh kurva di P₁ dengan kemiringan dm/dt = ${fmt2(rate)} kg/s. Garis ini menunjukkan laju perubahan massa tepat pada saat t = ${fmt2(t)} s.`,
    });
  }

  // Kurva m(t) pada domain penuh 0..12 s.
  const curvePts = [];
  for (let i = 0; i <= 192; i += 1) {
    const tt = (DOMAIN_MAX * i) / 192;
    curvePts.push({ x: sx(tt), y: sy(curve.value(tt, k)) });
  }
  strokePolyline(ctx, curvePts, { stroke: PALETTE.accent, width: hl('curve') ? 3.2 : 2.2 });
  regions.push({
    id: 'curve',
    kind: 'poly',
    points: curvePts,
    priority: 15,
    title: `Kurva m(t) — ${curve.label}`,
    text: `Tinggi kurva menyatakan massa m(t) dalam kg pada saat t. Kemiringan kurva di setiap titik adalah laju dm/dt. Bentuk kurva: ${curve.summary}.`,
  });

  // Region segitiga (kaki horizontal = Δt, kaki vertikal = Δm).
  regions.push({
    id: 'delta-t',
    kind: 'poly',
    points: [p1, corner],
    priority: 25,
    title: 'Δt — selang waktu',
    text: `Sisi horizontal segitiga: Δt = ${fmt2(dt)} s, jarak dari t = ${fmt2(t)} s ke t + Δt = ${fmt2(t + dt)} s. Geser slider Δt untuk memperkecilnya.`,
  });
  regions.push({
    id: 'delta-m',
    kind: 'poly',
    points: [corner, p2],
    priority: 25,
    title: 'Δm — perubahan massa',
    text: `Sisi vertikal segitiga: Δm = m(t + Δt) − m(t) = ${fmt2(m2)} − ${fmt2(m1)} = ${fmtSigned2(m2 - m1)} kg. Tanda positif berarti massa bertambah, negatif berarti berkurang.`,
  });

  // Titik P1 dan P2.
  drawDot(ctx, p1.x, p1.y, hl('p1') ? 6 : 4.5, { fill: PALETTE.accent, stroke: PALETTE.bgDeep, strokeWidth: 2 });
  drawDot(ctx, p2.x, p2.y, hl('p2') ? 6 : 4.5, { fill: PALETTE.amber, stroke: PALETTE.bgDeep, strokeWidth: 2 });
  regions.push({
    id: 'p1',
    kind: 'rect',
    rect: { x: p1.x - 13, y: p1.y - 13, w: 26, h: 26 },
    priority: 50,
    title: 'P₁ — titik awal (t, m(t))',
    text: `Koordinat P₁ = (${fmt2(t)} s, ${fmt2(m1)} kg). Garis singgung di titik ini memiliki kemiringan dm/dt = ${fmt2(rate)} kg/s.`,
  });
  regions.push({
    id: 'p2',
    kind: 'rect',
    rect: { x: p2.x - 13, y: p2.y - 13, w: 26, h: 26 },
    priority: 50,
    title: 'P₂ — titik pembanding',
    text: `Koordinat P₂ = (${fmt2(t + dt)} s, ${fmt2(m2)} kg). Selisih waktu dari P₁ adalah Δt = ${fmt2(dt)} s dan selisih massanya Δm = ${fmtSigned2(m2 - m1)} kg.`,
  });

  if (labels) {
    /** @type {{ x: number, y: number, w: number, h: number }[]} */
    const placed = [];
    const fitsPlot = (box) =>
      box.x >= plot.x0 + 3 &&
      box.x + box.w <= plot.x1 - 3 &&
      box.y >= plot.y0 + 3 &&
      box.y + box.h <= plot.y1 - 3;
    const collides = (box) => placed.some((other) => boxesOverlap(box, other, 3));
    const commit = (text, box, style) => {
      paintChip(ctx, text, box, style);
      placed.push(box);
    };

    // Chip P1 / P2 di dekat titiknya.
    const placePoint = (pos, text, color, border) => {
      const candidates = [
        chipBox(ctx, text, pos.x + 9, pos.y - 13, { align: 'left', padX: 5, height: 18 }),
        chipBox(ctx, text, pos.x - 9, pos.y - 13, { align: 'right', padX: 5, height: 18 }),
        chipBox(ctx, text, pos.x + 9, pos.y + 15, { align: 'left', padX: 5, height: 18 }),
        chipBox(ctx, text, pos.x - 9, pos.y + 15, { align: 'right', padX: 5, height: 18 }),
      ];
      const pick = candidates.find((box) => fitsPlot(box) && !collides(box));
      if (pick) commit(text, pick, { color, border });
    };
    // Pada kanvas sempit (< 420 px) chip P₁/P₂ dilewati agar chip Δt dan Δm tetap muat;
    // titik P₁/P₂ tetap bisa diketuk untuk tooltip koordinatnya.
    if (width >= 420) {
      placePoint(p1, 'P₁', PALETTE.accent, 'rgba(56, 189, 248, 0.35)');
      placePoint(p2, 'P₂', PALETTE.amber, 'rgba(217, 155, 38, 0.35)');
    }

    // Chip Δt di dekat sisi horizontal segitiga.
    if (dt > 0) {
      const textT = `Δt = ${fmt2(dt)} s`;
      const cx = (p1.x + corner.x) / 2;
      const shiftX = (box) => {
        const copy = { ...box };
        copy.x = clampNumber(copy.x, plot.x0 + 3, Math.max(plot.x0 + 3, plot.x1 - 3 - copy.w));
        return copy;
      };
      const below = shiftX(chipBox(ctx, textT, cx, corner.y + 19, { align: 'center' }));
      const above = shiftX(chipBox(ctx, textT, cx, corner.y - 19, { align: 'center' }));
      const candidatesT = [
        below,
        above,
        shiftX({ ...below, y: below.y + 21 }),
        shiftX({ ...above, y: above.y - 21 }),
        shiftX({ ...above, x: above.x + 34 }),
        shiftX({ ...below, x: below.x + 34 }),
      ];
      const pickT = candidatesT.find((box) => fitsPlot(box) && !collides(box));
      if (pickT) {
        commit(textT, pickT, { color: PALETTE.amber, border: 'rgba(217, 155, 38, 0.32)' });
        regions.push({
          id: 'delta-t',
          kind: 'rect',
          rect: pickT,
          priority: 46,
          title: 'Δt — selang waktu',
          text: `Sisi horizontal segitiga: Δt = ${fmt2(dt)} s, jarak dari t = ${fmt2(t)} s ke t + Δt = ${fmt2(t + dt)} s. Geser slider Δt untuk memperkecilnya.`,
        });
      }
    }

    // Chip Δm di dekat sisi vertikal segitiga; coba beberapa posisi agar tidak tumpang tindih.
    const textM = `Δm = ${fmtSigned2(m2 - m1)} kg`;
    const midY = (corner.y + p2.y) / 2;
    const clampY = (box) => ({
      ...box,
      y: clampNumber(box.y, plot.y0 + 3, Math.max(plot.y0 + 3, plot.y1 - 3 - box.h)),
    });
    const dmCandidates = [];
    for (const dy of [0, 22, 44, -22]) {
      dmCandidates.push(clampY(chipBox(ctx, textM, corner.x + 9, midY + dy, { align: 'left' })));
      dmCandidates.push(clampY(chipBox(ctx, textM, corner.x - 9, midY + dy, { align: 'right' })));
    }
    dmCandidates.push(clampY(chipBox(ctx, textM, p2.x + 12, p2.y + 18, { align: 'left' })));
    const pickM = dmCandidates.find((box) => fitsPlot(box) && !collides(box));
    if (pickM) {
      commit(textM, pickM, { color: PALETTE.amber, border: 'rgba(217, 155, 38, 0.32)' });
      regions.push({
        id: 'delta-m',
        kind: 'rect',
        rect: pickM,
        priority: 46,
        title: 'Δm — perubahan massa',
        text: `Sisi vertikal segitiga: Δm = m(t + Δt) − m(t) = ${fmt2(m2)} − ${fmt2(m1)} = ${fmtSigned2(m2 - m1)} kg. Tanda positif berarti massa bertambah, negatif berarti berkurang.`,
      });
    }

    // Chip kecil pada garis sekan & garis singgung hanya jika kanvas cukup lebar.
    if (width >= 480) {
      const lineChip = (text, seg, color, border) => {
        if (!seg) return;
        const [a, b] = seg;
        const candidates = [
          chipBox(ctx, text, b.x + 6, b.y - 12, { align: 'left' }),
          chipBox(ctx, text, a.x - 6, a.y - 12, { align: 'right' }),
          chipBox(ctx, text, b.x + 6, b.y + 14, { align: 'left' }),
          chipBox(ctx, text, a.x - 6, a.y + 14, { align: 'right' }),
        ];
        const pick = candidates.find((box) => fitsPlot(box) && !collides(box));
        if (pick) commit(text, pick, { color, border });
      };
      lineChip('sekan', secantLine, PALETTE.amber, 'rgba(217, 155, 38, 0.32)');
      lineChip('singgung', tangentLine, PALETTE.accent, 'rgba(56, 189, 248, 0.32)');
    }
  }

  // Tangki mini (hanya jika lebar kanvas cukup).
  if (hasTank) {
    const tankScale = niceScale(0, Math.max(range.max, 1), 4);
    const tankMax = tankScale.max;
    const tankX = plot.x1 + 24;
    const tankTop = plot.y0 + 4;
    const tankBottom = height - 46;
    const sign = signOf(rate);
    const surfaceColor = sign > 0 ? PALETTE.pos : sign < 0 ? PALETTE.neg : PALETTE.accent;
    drawTank(ctx, {
      x: tankX,
      top: tankTop,
      bottom: tankBottom,
      maxValue: tankMax,
      value: m1,
      baseline: null,
      color: surfaceColor,
      labels,
      highlight: hl('tank'),
      delta: null,
    });
    regions.push({
      id: 'tank',
      kind: 'rect',
      rect: tankRect(plot, width, height, tankTop, tankBottom),
      priority: 40,
      title: 'Tangki mini — ketinggian fluida',
      text: `Tinggi fluida menyatakan massa m(t) = ${fmt2(m1)} kg pada skala 0 sampai ${fmtCompact(tankMax)} kg. Warna permukaan menunjukkan tanda dm/dt: hijau saat naik, biru saat datar, merah saat turun.`,
    });
  }

  drawTags(ctx, labels ? tagItems : [], highlightId, regions);
  return { regions };
}

/**
 * Memecah area di bawah kurva menjadi kelompok bertanda (di atas/di bawah garis nol).
 * @param {{ x: number, y: number }[]} points titik-titik kurva berurutan dalam piksel
 * @param {number} zeroY posisi vertikal garis nol dalam piksel
 * @returns {{ sign: 1 | -1, polygon: { x: number, y: number }[] }[]}
 */
export function signedAreaGroups(points, zeroY) {
  const eps = 1e-9;
  /** @type {{ a: { x: number, y: number }, b: { x: number, y: number }, sign: 1 | -1 }[]} */
  const subs = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const va = zeroY - a.y;
    const vb = zeroY - b.y;
    if (Math.abs(va) < eps && Math.abs(vb) < eps) continue;
    if (va >= 0 && vb >= 0) {
      subs.push({ a, b, sign: 1 });
    } else if (va <= 0 && vb <= 0) {
      subs.push({ a, b, sign: -1 });
    } else {
      const frac = va / (va - vb);
      const c = { x: a.x + (b.x - a.x) * frac, y: zeroY };
      if (va > 0) {
        subs.push({ a, b: c, sign: 1 });
        subs.push({ a: c, b, sign: -1 });
      } else {
        subs.push({ a, b: c, sign: -1 });
        subs.push({ a: c, b, sign: 1 });
      }
    }
  }
  /** @type {{ sign: 1 | -1, pts: { x: number, y: number }[] }[]} */
  const groups = [];
  for (const sub of subs) {
    const last = groups[groups.length - 1];
    if (last && last.sign === sub.sign && Math.abs(last.pts[last.pts.length - 1].x - sub.a.x) < 1e-6) {
      last.pts.push(sub.b);
    } else {
      groups.push({ sign: sub.sign, pts: [sub.a, sub.b] });
    }
  }
  return groups.map((group) => {
    const first = group.pts[0];
    const last = group.pts[group.pts.length - 1];
    return {
      sign: group.sign,
      polygon: [{ x: first.x, y: zeroY }, ...group.pts, { x: last.x, y: zeroY }],
    };
  });
}

/**
 * Eksplorator Integral (Mode B).
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} width
 * @param {number} height
 * @param {{ display: { curveId: string, k: number, t: number, n: number, method: 'left' | 'mid' | 'right' }, labels: boolean, highlightId: string | null }} opts
 */
export function drawIntegralScene(ctx, width, height, opts) {
  const { display, labels, highlightId } = opts;
  const curve = getCurve(display.curveId);
  const k = display.k;
  const t = display.t;
  const n = display.n;
  const method = display.method;
  const hl = (id) => highlightId === id;

  const deltaExact = curve.integral(t, k);
  const m0 = curve.value(0, k);
  const mNow = m0 + deltaExact;
  const rects = riemannRects(curve, k, 0, t, n, method);
  const sum = rects.reduce((total, rect) => total + rect.area, 0);
  const error = Math.abs(sum - deltaExact);

  const rateRange = rangeOverDomain(curve, k, 'rate');
  const ratePad = Math.max(
    (rateRange.max - rateRange.min) * 0.06,
    0.05 * Math.max(1, Math.abs(rateRange.max), Math.abs(rateRange.min)),
  );
  const yScale = niceScale(
    Math.min(0, rateRange.min - ratePad),
    Math.max(0, rateRange.max + ratePad),
    6,
  );

  const methodBodies = {
    left: 'Tinggi tiap balok diambil dari ujung kiri balok. Untuk laju yang naik, hasilnya cenderung kurang dari luas eksak.',
    mid: 'Tinggi tiap balok diambil dari titik tengah balok. Biasanya paling akurat untuk jumlah balok yang sama.',
    right: 'Tinggi tiap balok diambil dari ujung kanan balok. Untuk laju yang naik, hasilnya cenderung lebih dari luas eksak.',
  };
  const tagItems = [
    {
      id: 'tag-n',
      text: `N = ${n}`,
      title: 'Jumlah balok N',
      body: `Selang [0, t] dibagi menjadi ${n} balok sama lebar: Δt = t/N = ${fmt2(t)} / ${n} = ${fmt3(t / n)} s.`,
    },
    {
      id: 'tag-method',
      text: `metode = ${getMethodLabel(method)}`,
      title: 'Aturan titik sampel',
      body: methodBodies[method] || methodBodies.mid,
    },
    {
      id: 'tag-error',
      text: `galat = ${fmt3(error)}`,
      title: 'Galat jumlah Riemann',
      body: `|Σ − ∫| = |${fmt2(sum)} − ${fmt2(deltaExact)}| = ${fmt3(error)} kg. Makin besar N, makin tipis balok dan makin kecil galatnya.`,
    },
    {
      id: 'tag-area',
      text: `luas = ${fmtSigned2(deltaExact)}`,
      title: 'Luas eksak — Δm',
      body: `Luas bertanda eksak dari 0 sampai t = ${fmt2(t)} s adalah Δm = ${fmtSigned2(deltaExact)} kg. Luas hijau menambah massa, luas merah mengurangi massa.`,
    },
  ];

  const hasTank = width >= TANK_MIN_WIDTH;
  const layout = computeLayout(ctx, width, height, tagItems, labels, hasTank);
  const { plot } = layout;
  const { sx, sy } = makeMappers(plot, yScale);
  const regions = [];
  const zeroY = sy(0);

  drawPlotFrame(ctx, layout, X_TICKS, yScale, { labels, yTitle: 'laju ṁ (kg/s)', sx, sy });

  // Luas eksak bertanda dari 0 sampai t.
  const areaPts = [];
  const areaSteps = Math.max(120, Math.ceil(t * 16));
  for (let i = 0; i <= areaSteps; i += 1) {
    const tau = (t * i) / areaSteps;
    areaPts.push({ x: sx(tau), y: sy(curve.rate(tau, k)) });
  }
  const groups = signedAreaGroups(areaPts, zeroY);
  const areaAlpha = hl('exact-area') ? 0.3 : 0.2;
  const areaTitle = 'Luas eksak — ∫ ṁ dt';
  const areaText = `Luas bertanda antara kurva laju dan garis nol, dari 0 sampai t = ${fmt2(t)} s. Hasil eksaknya Δm = ${fmtSigned2(deltaExact)} kg. Hijau menambah massa, merah mengurangi.`;
  for (const group of groups) {
    fillPolygon(ctx, group.polygon, group.sign > 0 ? PALETTE.pos : PALETTE.neg, areaAlpha);
    regions.push({
      id: 'exact-area',
      kind: 'polygon',
      points: group.polygon,
      priority: 16,
      title: areaTitle,
      text: areaText,
    });
  }
  // Tepi kurva yang membatasi luas eksak (0..t) juga bisa di-hover sebagai luas eksak;
  // balok Riemann (prioritas 30) dan garis nol (28) tetap menang bila berdekatan.
  if (areaPts.length >= 2) {
    regions.push({
      id: 'exact-area',
      kind: 'poly',
      points: areaPts,
      priority: 16,
      title: areaTitle,
      text: areaText,
    });
  }

  // Balok Riemann.
  const sampleWord = method === 'left' ? 'kiri' : method === 'right' ? 'kanan' : 'tengah';
  for (const rect of rects) {
    const xa = sx(rect.x0);
    const xb = sx(rect.x1);
    const yv = sy(rect.height);
    const top = Math.min(yv, zeroY);
    const h = Math.abs(zeroY - yv);
    const w = Math.max(0.5, xb - xa);
    const barHl = hl(`bar-${rect.index}`);
    ctx.save();
    ctx.fillStyle = PALETTE.amber;
    ctx.globalAlpha = barHl ? 0.3 : 0.15;
    ctx.fillRect(xa, top, w, h);
    if (h > 0.6) {
      ctx.globalAlpha = barHl ? 0.95 : 0.72;
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = barHl ? 1.8 : 1;
      ctx.strokeRect(xa + 0.5, top + 0.5, Math.max(0.5, w - 1), Math.max(0.5, h - 1));
    } else {
      ctx.globalAlpha = barHl ? 0.95 : 0.72;
      ctx.fillRect(xa, zeroY - 0.75, w, 1.5);
    }
    ctx.restore();

    const hitH = Math.max(6, h);
    const hitY = Math.max(plot.y0, top - (hitH - h) / 2);
    regions.push({
      id: `bar-${rect.index}`,
      kind: 'rect',
      rect: { x: xa, y: hitY, w, h: Math.min(hitH, plot.y1 - hitY) },
      priority: 30,
      title: `Balok Riemann #${rect.index + 1}`,
      text: `Lebar Δt = ${fmt2(rect.dx)} s. Tinggi diambil di titik ${sampleWord} τ = ${fmt2(rect.sample)} s: ṁ = ${fmt2(rect.height)} kg/s. Luas balok = ${fmtSigned2(rect.area)} kg (${rect.area >= 0 ? 'menambah' : 'mengurangi'} massa).`,
    });
  }

  // Garis nol tegas.
  drawLine(ctx, plot.x0, zeroY, plot.x1, zeroY, {
    stroke: hl('zero') ? 'rgba(237, 237, 237, 0.82)' : PALETTE.zero,
    width: hl('zero') ? 2.2 : 1.5,
  });
  regions.push({
    id: 'zero',
    kind: 'poly',
    points: [
      { x: plot.x0, y: zeroY },
      { x: plot.x1, y: zeroY },
    ],
    priority: 28,
    title: 'Garis nol — 0 kg/s',
    text: 'Garis acuan laju nol. Setiap area di atasnya dihitung positif (massa bertambah); setiap area di bawahnya dihitung negatif (massa berkurang).',
  });
  if (labels) {
    const zeroPillY = zeroY - plot.y0 >= 30 ? zeroY - 24 : zeroY + 5;
    const zeroRect = drawPill(ctx, plot.x0 + 6, zeroPillY, '0 kg/s', {
      font: FONT_MONO,
      fontSize: 10,
      height: 18,
      padX: 6,
      bg: 'rgba(25, 25, 27, 0.94)',
      border: hl('zero') ? 'rgba(237, 237, 237, 0.42)' : PALETTE.hairlineStrong,
      color: PALETTE.inkSoft,
    });
    regions.push({
      id: 'zero',
      kind: 'rect',
      rect: zeroRect,
      priority: 28,
      title: 'Garis nol — 0 kg/s',
      text: 'Garis acuan laju nol. Setiap area di atasnya dihitung positif (massa bertambah); setiap area di bawahnya dihitung negatif (massa berkurang).',
    });
  }

  // Garis batas atas t.
  const xB = sx(t);
  drawLine(ctx, xB, plot.y0, xB, plot.y1, {
    stroke: PALETTE.accent,
    width: hl('boundary') ? 2.6 : 1.6,
    dash: [5, 4],
    alpha: 0.9,
  });
  regions.push({
    id: 'boundary',
    kind: 'poly',
    points: [
      { x: xB, y: plot.y0 },
      { x: xB, y: plot.y1 },
    ],
    priority: 35,
    title: 'Batas atas t',
    text: `Integral hanya menjumlahkan laju dari 0 sampai t = ${fmt2(t)} s. Geser slider t untuk memindahkan garis batas ini.`,
  });

  // Kurva laju ṁ(t) pada domain penuh 0..12 s.
  const ratePts = [];
  for (let i = 0; i <= 192; i += 1) {
    const tt = (DOMAIN_MAX * i) / 192;
    ratePts.push({ x: sx(tt), y: sy(curve.rate(tt, k)) });
  }
  strokePolyline(ctx, ratePts, { stroke: PALETTE.accent, width: hl('rate-curve') ? 3.2 : 2.2 });
  regions.push({
    id: 'rate-curve',
    kind: 'poly',
    points: ratePts,
    priority: 15,
    title: `Kurva laju ṁ(t) — ${curve.label}`,
    text: 'Kurva ini menunjukkan laju aliran massa dalam kg/s. Di atas garis nol laju positif (massa bertambah); di bawah garis nol laju negatif (massa berkurang).',
  });

  if (labels) {
    const boundaryText = `t = ${fmt2(t)} s`;
    const bm = pillMetrics(ctx, boundaryText, { fontSize: 10, height: 20, padX: 7 });
    const bx =
      xB + 6 + bm.w <= plot.x1 - 4
        ? xB + 6
        : Math.max(plot.x0 + 4, xB - 6 - bm.w);
    const boundaryRect = drawPill(ctx, bx, plot.y0 + 5, boundaryText, {
      font: FONT_MONO,
      fontSize: 10,
      height: 20,
      padX: 7,
      bg: 'rgba(17, 17, 19, 0.95)',
      border: hl('boundary') ? 'rgba(56, 189, 248, 0.7)' : 'rgba(56, 189, 248, 0.35)',
      color: PALETTE.accent,
    });
    regions.push({
      id: 'boundary',
      kind: 'rect',
      rect: boundaryRect,
      priority: 35,
      title: 'Batas atas t',
      text: `Integral hanya menjumlahkan laju dari 0 sampai t = ${fmt2(t)} s. Geser slider t untuk memindahkan garis batas ini.`,
    });
  }

  // Tangki mini dengan garis acuan m0.
  if (hasTank) {
    const valueRange = rangeOverDomain(curve, k, 'value');
    const tankScale = niceScale(0, Math.max(valueRange.max, m0, 1), 4);
    const tankMax = tankScale.max;
    const tankX = plot.x1 + 24;
    const tankTop = plot.y0 + 4;
    const tankBottom = height - 52;
    const deltaSign = signOf(deltaExact);
    const color = deltaSign > 0 ? PALETTE.pos : deltaSign < 0 ? PALETTE.neg : PALETTE.accent;
    drawTank(ctx, {
      x: tankX,
      top: tankTop,
      bottom: tankBottom,
      maxValue: tankMax,
      value: mNow,
      baseline: m0,
      color,
      labels,
      highlight: hl('tank'),
      delta: deltaExact,
    });
    const deltaWord = deltaSign > 0 ? 'massa bertambah' : deltaSign < 0 ? 'massa berkurang' : 'massa tidak berubah';
    regions.push({
      id: 'tank',
      kind: 'rect',
      rect: tankRect(plot, width, height, tankTop, tankBottom),
      priority: 40,
      title: 'Tangki mini — m₀ dan Δm',
      text: `Tinggi fluida menunjukkan m(t) = ${fmt2(mNow)} kg pada skala 0 sampai ${fmtCompact(tankMax)} kg. Garis putus-putus kuning adalah massa awal m₀ = ${fmt2(m0)} kg. Selisihnya Δm = ${fmtSigned2(deltaExact)} kg (${deltaWord}).`,
    });
  }

  drawTags(ctx, labels ? tagItems : [], highlightId, regions);
  return { regions };
}
