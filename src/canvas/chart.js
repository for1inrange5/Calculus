/**
 * Grafik pasangan Chart.js (statis, tanpa animasi):
 *   - mode derivative: kurva laju eksak ṁ(t) = dm/dt pada domain 0..12 s + garis nol + titik di t.
 *   - mode integral:   kurva massa m(t) = m₀ + ∫₀ᵗ ṁ dτ pada domain 0..12 s + garis m₀ + titik di t.
 */

import { Chart, registerables } from 'chart.js';
import { DOMAIN_MAX, getCurve, niceScale, rangeOverDomain, sampleFunction } from '../math/calculus.js';
import { fmtCompact } from '../lib/format.js';
import { PALETTE, FONT_MONO } from './draw.js';

Chart.register(...registerables);

/** Tick sumbu X yang wajib tampil lengkap: 0s, 2s, 4s, 6s, 8s, 10s, 12s. */
export const CHART_X_TICKS = [0, 2, 4, 6, 8, 10, 12];
export const CHART_X_LABELS = CHART_X_TICKS.map((tick) => `${tick}s`);

const SAMPLE_COUNT = 144;
const TICK_FONT = { family: FONT_MONO, size: 10 };

/**
 * @param {{ mode: 'derivative' | 'integral', curveId: string, k: number, t: number }} params
 */
export function computeChartData({ mode, curveId, k, t }) {
  const curve = getCurve(curveId);
  const isIntegral = mode === 'integral';
  let yScale;

  if (isIntegral) {
    const range = rangeOverDomain(curve, k, 'value');
    const pad = Math.max((range.max - range.min) * 0.06, 1);
    yScale = niceScale(range.min - pad, range.max + pad, 5);
  } else {
    const range = rangeOverDomain(curve, k, 'rate');
    const pad = Math.max(
      (range.max - range.min) * 0.06,
      0.05 * Math.max(1, Math.abs(range.max), Math.abs(range.min)),
    );
    yScale = niceScale(Math.min(0, range.min - pad), Math.max(0, range.max + pad), 5);
  }

  const m0 = curve.value(0, k);
  /** @type {any[]} */
  let datasets;

  if (isIntegral) {
    datasets = [
      {
        label: 'm(t)',
        data: sampleFunction((x) => curve.value(x, k), SAMPLE_COUNT, 0, DOMAIN_MAX),
        borderColor: PALETTE.accent,
        backgroundColor: PALETTE.accent,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0,
        order: 2,
      },
      {
        label: 'm₀',
        data: [
          { x: 0, y: m0 },
          { x: DOMAIN_MAX, y: m0 },
        ],
        borderColor: PALETTE.amber,
        borderWidth: 1.3,
        borderDash: [5, 4],
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0,
        order: 3,
      },
      {
        label: 'penanda t',
        data: [{ x: t, y: curve.value(t, k) }],
        showLine: false,
        pointRadius: 5,
        pointHoverRadius: 0,
        pointBackgroundColor: PALETTE.accent,
        pointBorderColor: PALETTE.bgDeep,
        pointBorderWidth: 2,
        order: 1,
      },
    ];
  } else {
    datasets = [
      {
        label: 'ṁ(t)',
        data: sampleFunction((x) => curve.rate(x, k), SAMPLE_COUNT, 0, DOMAIN_MAX),
        borderColor: PALETTE.accent,
        backgroundColor: PALETTE.accent,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0,
        order: 2,
      },
      {
        label: 'nol',
        data: [
          { x: 0, y: 0 },
          { x: DOMAIN_MAX, y: 0 },
        ],
        borderColor: 'rgba(237, 237, 237, 0.38)',
        borderWidth: 1.2,
        borderDash: [4, 4],
        pointRadius: 0,
        pointHoverRadius: 0,
        tension: 0,
        order: 3,
      },
      {
        label: 'penanda t',
        data: [{ x: t, y: curve.rate(t, k) }],
        showLine: false,
        pointRadius: 5,
        pointHoverRadius: 0,
        pointBackgroundColor: PALETTE.accent,
        pointBorderColor: PALETTE.bgDeep,
        pointBorderWidth: 2,
        order: 1,
      },
    ];
  }

  return { datasets, yScale, m0 };
}

/**
 * @param {{ min: number, max: number, step: number }} yScale
 */
function baseOptions(yScale) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    events: [],
    devicePixelRatio:
      typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1,
    layout: {
      padding: { top: 6, right: 16, bottom: 2, left: 4 },
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
    scales: {
      x: {
        type: 'linear',
        min: 0,
        max: DOMAIN_MAX,
        grid: {
          color: PALETTE.grid,
          drawTicks: false,
          tickLength: 0,
        },
        border: { color: PALETTE.hairlineStrong },
        ticks: {
          stepSize: 2,
          autoSkip: false,
          maxRotation: 0,
          minRotation: 0,
          padding: 6,
          color: PALETTE.inkDim,
          font: TICK_FONT,
          callback: (value) => `${Number(value)}s`,
        },
        afterBuildTicks: (axis) => {
          // Paksa tepat 7 tick agar label 0s..12s tidak pernah hilang atau terpotong.
          axis.ticks = CHART_X_TICKS.map((value) => ({ value }));
        },
      },
      y: {
        type: 'linear',
        min: yScale.min,
        max: yScale.max,
        grid: {
          color: PALETTE.grid,
          drawTicks: false,
          tickLength: 0,
        },
        border: { display: false },
        ticks: {
          stepSize: yScale.step,
          autoSkip: false,
          padding: 6,
          color: PALETTE.inkDim,
          font: TICK_FONT,
          callback: (value) => fmtCompact(Number(value)),
        },
      },
    },
  };
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ mode: 'derivative' | 'integral', curveId: string, k: number, t: number }} params
 * @returns {Chart}
 */
export function createPairedChart(canvas, params) {
  const { datasets, yScale } = computeChartData(params);
  return new Chart(canvas, {
    type: 'line',
    data: { datasets },
    options: baseOptions(yScale),
  });
}

/**
 * Memperbarui data & skala tanpa animasi (grafik tetap diam).
 * @param {Chart} chart
 * @param {{ mode: 'derivative' | 'integral', curveId: string, k: number, t: number }} params
 */
export function updatePairedChart(chart, params) {
  const { datasets, yScale } = computeChartData(params);
  chart.data.datasets = datasets;
  const yOptions = chart.options.scales?.y;
  if (yOptions) {
    yOptions.min = yScale.min;
    yOptions.max = yScale.max;
    if (yOptions.ticks) yOptions.ticks.stepSize = yScale.step;
  }
  chart.update('none');
}
