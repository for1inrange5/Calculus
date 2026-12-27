import { useEffect, useRef } from 'react';
import { CHART_X_LABELS, createPairedChart, updatePairedChart } from '../canvas/chart.js';
import { getCurve } from '../math/calculus.js';
import { fmt2, fmtTex2 } from '../lib/format.js';
import Tex from './Tex.jsx';

const r = String.raw;

/**
 * Bingkai grafik pasangan Chart.js. Statis: tanpa animasi, tanpa event hover.
 * Grafik dibuat sekali lalu diperbarui dengan chart.update('none') saat kontrol berubah.
 *
 * @param {{ mode: 'derivative' | 'integral', curveId: string, k: number, t: number }} props
 */
export default function PairedChart({ mode, curveId, k, t }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(/** @type {import('chart.js').Chart | null} */ (null));
  const initialRef = useRef({ mode, curveId, k, t });
  initialRef.current = { mode, curveId, k, t };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const chart = createPairedChart(canvas, initialRef.current);
    chartRef.current = chart;
    return () => {
      chart.destroy();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    updatePairedChart(chart, { mode, curveId, k, t });
  }, [mode, curveId, k, t]);

  const curve = getCurve(curveId);
  const isIntegral = mode === 'integral';
  const title = isIntegral ? 'Grafik pasangan: massa m(t)' : 'Grafik pasangan: laju sesaat ṁ(t)';
  const ariaLabel = isIntegral
    ? `Grafik garis massa m(t) untuk kurva ${curve.label} pada domain 0 sampai 12 detik, dengan garis acuan massa awal dan titik penanda di t = ${fmt2(t)} detik. Sumbu horizontal berlabel ${CHART_X_LABELS.join(', ')}.`
    : `Grafik garis laju sesaat untuk kurva ${curve.label} pada domain 0 sampai 12 detik, dengan garis nol dan titik penanda di t = ${fmt2(t)} detik. Sumbu horizontal berlabel ${CHART_X_LABELS.join(', ')}.`;

  return (
    <section
      className="min-w-0 rounded-xl border border-hairline bg-bgCard p-4 sm:p-5"
      aria-label={title}
      data-chart-ticks={CHART_X_LABELS.join(',')}
    >
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-[12.5px] leading-relaxed text-inkSoft">
        {isIntegral ? (
          <>
            Domain penuh 0–12 detik. Garis putus-putus kuning adalah massa awal <Tex tex="m_0" />; titik
            penanda berada di <Tex tex={r`t = ${fmtTex2(t)}\ \text{s}`} />.
          </>
        ) : (
          <>
            Domain penuh 0–12 detik. Garis putus-putus adalah garis nol; titik penanda berada di{' '}
            <Tex tex={r`t = ${fmtTex2(t)}\ \text{s}`} />.
          </>
        )}
      </p>
      <div className="relative mt-4 h-[200px] w-full sm:h-[210px]">
        <canvas ref={canvasRef} role="img" aria-label={ariaLabel} />
      </div>
      <p className="mt-3 text-[11.5px] leading-relaxed text-inkDim">
        Sumbu horizontal menampilkan label lengkap 0s, 2s, 4s, 6s, 8s, 10s, dan 12s. Grafik ini tidak beranimasi dan tidak merespons hover.
      </p>
    </section>
  );
}
