import { getMethodLabel, riemannSum, secantRate } from '../math/calculus.js';
import { fmt2, fmt3, fmtTex2, fmtTex3 } from '../lib/format.js';
import Tex from './Tex.jsx';

const r = String.raw;

const METHOD_PHRASE = {
  left: 'titik kiri',
  mid: 'titik tengah',
  right: 'titik kanan',
};

/**
 * Panel penurunan live (KaTeX):
 *  1) rumus umum, 2) substitusi angka saat ini, 3) rumus analitik kurva aktif + kesimpulan.
 *
 * @param {{ mode: 'derivative' | 'integral', curve: any, k: number, t: number, dt?: number, n?: number, method?: 'left' | 'mid' | 'right' }} props
 */
export default function EquationPanel({ mode, curve, k, t, dt = 1, n = 12, method = 'mid' }) {
  const isIntegral = mode === 'integral';

  let generalTex;
  let substitutionTex;
  let conclusion;

  if (isIntegral) {
    const m0 = curve.value(0, k);
    const deltaExact = curve.integral(t, k);
    const mNow = m0 + deltaExact;
    const sum = riemannSum(curve, k, 0, t, n, method);
    const error = Math.abs(sum - deltaExact);

    generalTex = r`\begin{aligned}
&\Delta m = \int_0^t \dot m(\tau)\,d\tau \\[4pt]
&\Delta m \approx \sum_{i=1}^{N} \dot m(t_i^{*})\,\Delta t \\[4pt]
&\Delta t = \frac{t}{N}
\end{aligned}`;

    substitutionTex = r`\begin{aligned}
&\Delta t = \frac{${fmtTex2(t)}}{${n}} = ${fmtTex3(t / n)}\ \text{s} \\[4pt]
&\Sigma_{\text{Riemann}} = ${fmtTex2(sum)}\ \text{kg} \\[4pt]
&\int_0^{${fmtTex2(t)}} \dot m(\tau)\,d\tau = ${fmtTex2(deltaExact)}\ \text{kg} \\[4pt]
&\text{galat} = \left|\Sigma - \int\right| = ${fmtTex3(error)}\ \text{kg} \\[4pt]
&m(t) = m_0 + \Delta m \\[2pt]
&\quad = ${fmtTex2(m0)} + (${fmtTex2(deltaExact)}) = ${fmtTex2(mNow)}\ \text{kg}
\end{aligned}`;

    conclusion = `Dengan ${n} balok dan aturan ${METHOD_PHRASE[method] || 'titik tengah'}, jumlah Riemann ${fmt2(sum)} kg mendekati integral eksak ${fmt2(deltaExact)} kg (galat ${fmt3(error)} kg). ${curve.noteIntegral}`;
  } else {
    const m1 = curve.value(t, k);
    const m2 = curve.value(t + dt, k);
    const secant = secantRate(curve, k, t, dt);
    const rate = curve.rate(t, k);
    const error = Math.abs(secant - rate);

    generalTex = r`\begin{aligned}
&\frac{\Delta m}{\Delta t} = \frac{m(t+\Delta t)-m(t)}{\Delta t} \\[4pt]
&\frac{dm}{dt} = \lim_{\Delta t \to 0}\frac{\Delta m}{\Delta t}
\end{aligned}`;

    substitutionTex = r`\begin{aligned}
&\frac{\Delta m}{\Delta t} = \frac{m(${fmtTex2(t + dt)}) - m(${fmtTex2(t)})}{${fmtTex2(dt)}} \\[4pt]
&\quad = \frac{${fmtTex2(m2)} - ${fmtTex2(m1)}}{${fmtTex2(dt)}} = ${fmtTex2(secant)}\ \text{kg/s} \\[4pt]
&\left.\frac{dm}{dt}\right|_{t=${fmtTex2(t)}} = ${fmtTex2(rate)}\ \text{kg/s} \\[4pt]
&\text{galat} = \left|\frac{\Delta m}{\Delta t} - \frac{dm}{dt}\right| = ${fmtTex3(error)}\ \text{kg/s}
\end{aligned}`;

    conclusion = `Pada saat t = ${fmt2(t)} s, garis singgung (laju sesaat) bernilai ${fmt2(rate)} kg/s sedangkan garis sekan dengan selang ${fmt2(dt)} s bernilai ${fmt2(secant)} kg/s (galat ${fmt3(error)} kg/s). ${curve.noteDerivative}`;
  }

  const methodLabel = isIntegral ? getMethodLabel(method) : '';

  return (
    <section
      className="min-w-0 rounded-xl border border-hairline bg-bgCard p-4 sm:p-5"
      aria-label="Penurunan live"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Penurunan live</h2>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-inkDim">
          <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
          mengikuti slider
        </span>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <h3 className="mb-1.5 text-[12px] font-medium text-inkSoft">1. Rumus umum</h3>
          <Tex display tex={generalTex} />
        </div>

        <div className="border-t border-hairline pt-4">
          <h3 className="mb-1.5 text-[12px] font-medium text-inkSoft">2. Substitusi angka saat ini</h3>
          <Tex display tex={substitutionTex} />
        </div>

        <div className="border-t border-hairline pt-4">
          <h3 className="mb-1.5 text-[12px] font-medium text-inkSoft">
            3. Rumus analitik kurva aktif — {curve.label}
            {isIntegral ? ` · aturan ${methodLabel}` : ''}
          </h3>
          <div className="space-y-1">
            <Tex display tex={curve.formulaTex} />
            <Tex display tex={isIntegral ? curve.deltaTex : curve.rateTex} />
          </div>
          <p className="mt-2.5 text-[13px] leading-6 text-inkSoft">{conclusion}</p>
        </div>
      </div>
    </section>
  );
}
