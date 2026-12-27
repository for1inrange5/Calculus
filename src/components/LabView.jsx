import { useRef } from 'react';
import {
  CURVES,
  RIEMANN_METHODS,
  getCurve,
  getMethodLabel,
  riemannSum,
  secantRate,
} from '../math/calculus.js';
import { PALETTE } from '../canvas/draw.js';
import { fmt2, fmt3, fmtTex2 } from '../lib/format.js';
import { defaultDerivative, defaultIntegral } from '../lib/route.js';
import LabCanvas from './LabCanvas.jsx';
import KpiStrip from './KpiStrip.jsx';
import EquationPanel from './EquationPanel.jsx';
import PairedChart from './PairedChart.jsx';
import Tex from './Tex.jsx';
import LucideIcon from './LucideIcon.jsx';

const r = String.raw;

const MODES = [
  { id: 'derivative', label: 'Turunan', icon: 'ChartLine' },
  { id: 'integral', label: 'Integral', icon: 'ChartArea' },
];

const MODE_COPY = {
  derivative: {
    title: 'Eksplorator Turunan',
    description:
      'Pilih kurva, geser waktu dan selang, lalu bandingkan kemiringan garis sekan (rata-rata) dengan garis singgung (sesaat). Grafik diam sampai kamu mengubah kontrolnya.',
  },
  integral: {
    title: 'Eksplorator Integral',
    description:
      'Geser batas atas, ubah jumlah balok, dan bandingkan aturan Kiri, Tengah, serta Kanan. Lihat bagaimana jumlah Riemann mendekati luas eksak dan bagaimana tangki mini mengikuti perubahan massa.',
  },
};

const LEGENDS = {
  derivative: [
    { kind: 'line', color: PALETTE.accent, label: 'Kurva m(t)' },
    { kind: 'line', color: PALETTE.amber, label: 'Garis sekan (rata-rata)', dash: true },
    { kind: 'line', color: PALETTE.accent, label: 'Garis singgung (sesaat)', thin: true },
  ],
  integral: [
    { kind: 'line', color: PALETTE.accent, label: 'Kurva laju ṁ(t)' },
    { kind: 'box', color: PALETTE.amber, label: 'Balok Riemann' },
    { kind: 'box', color: PALETTE.pos, label: 'Luas positif (+)' },
    { kind: 'box', color: PALETTE.neg, label: 'Luas negatif (−)' },
    { kind: 'line', color: PALETTE.amber, label: 'Acuan m₀', dash: true, thin: true },
  ],
};

const DT_PRESETS = [
  { value: 2, label: '2,0 s' },
  { value: 0.5, label: '0,5 s' },
  { value: 0.05, label: '0,05 s' },
];

const N_PRESETS = [4, 12, 48];

/**
 * @param {{ active: boolean, onClick: () => void, children: import('react').ReactNode, ariaLabel?: string }} props
 */
function PresetButton({ active, onClick, children, ariaLabel }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`min-h-[40px] rounded-lg border px-2.5 font-mono text-[11.5px] tabular-nums transition-colors duration-150 ${
        active
          ? 'border-accent/50 bg-accent/10 text-ink'
          : 'border-hairline bg-bgStage text-inkSoft hover:border-hairlineStrong hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

/**
 * @param {{ id: string, label: import('react').ReactNode, valueText: string, ariaLabel: string, min: number, max: number, step: number, value: number, onChange: (value: number) => void, minLabel: string, maxLabel: string, presets?: import('react').ReactNode }} props
 */
function SliderControl({
  id,
  label,
  valueText,
  ariaLabel,
  min,
  max,
  step,
  value,
  onChange,
  minLabel,
  maxLabel,
  presets,
}) {
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-inkSoft">
          {label}
        </label>
        <span className="font-mono text-xs tabular-nums text-ink">{valueText}</span>
      </div>
      <input
        id={id}
        type="range"
        className="range mt-0.5 w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={ariaLabel}
        aria-valuetext={valueText}
      />
      <div className="flex items-center justify-between font-mono text-[10.5px] tabular-nums text-inkDim">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
      {presets ? <div className="mt-1.5 flex flex-wrap items-center gap-1.5">{presets}</div> : null}
    </div>
  );
}

/**
 * Halaman Laboratorium Grafik Statis: tab mode (roving tabIndex), kontrol, kanvas, KPI,
 * panel penurunan live, dan grafik pasangan Chart.js.
 *
 * @param {{ lab: any, onChangeLab: (nextLab: any) => void }} props
 */
export default function LabView({ lab, onChangeLab }) {
  const mode = lab.mode === 'integral' ? 'integral' : 'derivative';
  const state = lab[mode];
  const curve = getCurve(state.curveId);
  const tabRefs = useRef({});

  const updateActive = (patch) => {
    onChangeLab({ ...lab, mode, [mode]: { ...state, ...patch } });
  };

  const selectMode = (nextMode) => {
    if (nextMode === mode) return;
    onChangeLab({ ...lab, mode: nextMode });
  };

  const handleTabKeyDown = (event) => {
    const index = MODES.findIndex((item) => item.id === mode);
    let nextIndex = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % MODES.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + MODES.length) % MODES.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = MODES.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextMode = MODES[nextIndex].id;
    selectMode(nextMode);
    const target = tabRefs.current[nextMode];
    if (target) target.focus();
  };

  const resetControls = () => {
    onChangeLab({
      ...lab,
      mode,
      [mode]: mode === 'derivative' ? defaultDerivative() : defaultIntegral(),
    });
  };

  // ---- Nilai turunan / integral untuk KPI, panel persamaan, dan grafik pasangan ----
  let kpiItems;
  if (mode === 'derivative') {
    const { t, dt, k } = state;
    const m1 = curve.value(t, k);
    const m2 = curve.value(t + dt, k);
    const secant = secantRate(curve, k, t, dt);
    const rate = curve.rate(t, k);
    const error = Math.abs(secant - rate);
    const errorTone = error < 0.2 ? 'text-pos' : error < 1.5 ? 'text-amberTone' : 'text-neg';
    kpiItems = [
      {
        key: 'mass',
        label: <Tex tex="m(t)" />,
        value: fmt2(m1),
        unit: 'kg',
        hint: 'massa saat t',
      },
      {
        key: 'secant',
        label: <Tex tex={r`\frac{\Delta m}{\Delta t}`} />,
        value: fmt2(secant),
        unit: 'kg/s',
        hint: 'laju rata-rata · garis sekan',
        toneClass: 'text-amberTone',
      },
      {
        key: 'rate',
        label: <Tex tex={r`\frac{dm}{dt}`} />,
        value: fmt2(rate),
        unit: 'kg/s',
        hint: 'laju sesaat · garis singgung',
        toneClass: 'text-accent',
      },
      {
        key: 'error',
        label: 'Galat',
        value: fmt3(error),
        unit: 'kg/s',
        hint: <Tex tex={r`\left|\frac{\Delta m}{\Delta t} - \frac{dm}{dt}\right|`} />,
        toneClass: errorTone,
      },
    ];
  } else {
    const { t, k, n, method } = state;
    const m0 = curve.value(0, k);
    const delta = curve.integral(t, k);
    const mNow = m0 + delta;
    const sum = riemannSum(curve, k, 0, t, n, method);
    const error = Math.abs(sum - delta);
    const errorTone = error < 0.1 ? 'text-pos' : error < 1 ? 'text-amberTone' : 'text-neg';
    kpiItems = [
      {
        key: 'riemann',
        label: (
          <span className="inline-flex items-center gap-1.5">
            <span>Riemann</span>
            <Tex tex={r`\Sigma`} />
          </span>
        ),
        value: fmt2(sum),
        unit: 'kg',
        hint: `${n} balok · aturan ${getMethodLabel(method)}`,
        toneClass: 'text-amberTone',
      },
      {
        key: 'exact',
        label: (
          <span className="inline-flex items-center gap-1.5">
            <span>Eksak</span>
            <Tex tex={r`\int_0^t \dot m\,d\tau`} />
          </span>
        ),
        value: fmt2(delta),
        unit: 'kg',
        hint: 'luas bertanda eksak',
        toneClass: 'text-accent',
      },
      {
        key: 'error',
        label: 'Galat',
        value: fmt3(error),
        unit: 'kg',
        hint: 'selisih jumlah Riemann dengan integral',
        toneClass: errorTone,
      },
      {
        key: 'mass',
        label: <Tex tex="m(t)" />,
        value: fmt2(mNow),
        unit: 'kg',
        hint: <Tex tex={r`m_0 + \Delta m = ${fmtTex2(m0)} + (${fmtTex2(delta)})`} />,
      },
    ];
  }

  const copy = MODE_COPY[mode];

  return (
    <div className="mx-auto w-full max-w-[1120px]">
      <header className="mb-5 sm:mb-6">
        <div className="flex items-center gap-2 text-xs text-inkDim">
          <LucideIcon name="FlaskConical" size={14} className="text-accent" />
          <span>Laboratorium Grafik Statis</span>
        </div>
        <div className="mt-2.5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">
              {copy.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-inkSoft">{copy.description}</p>
          </div>
          <div
            role="tablist"
            aria-label="Mode laboratorium"
            className="inline-flex w-fit shrink-0 rounded-xl border border-hairline bg-bgCard p-1"
          >
            {MODES.map((item) => {
              const active = item.id === mode;
              return (
                <button
                  key={item.id}
                  ref={(element) => {
                    tabRefs.current[item.id] = element;
                  }}
                  id={`lab-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="lab-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => selectMode(item.id)}
                  onKeyDown={handleTabKeyDown}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors duration-150 ${
                    active
                      ? 'border-hairlineStrong bg-bgRaised text-ink'
                      : 'border-transparent text-inkSoft hover:text-ink'
                  }`}
                >
                  <LucideIcon
                    name={item.icon}
                    size={16}
                    className={active ? 'text-accent' : 'text-inkDim'}
                  />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div
        id="lab-panel"
        role="tabpanel"
        aria-labelledby={`lab-tab-${mode}`}
        className="space-y-4 sm:space-y-5"
      >
        {/* Kontrol */}
        <section
          className="rounded-xl border border-hairline bg-bgCard p-4 sm:p-5"
          aria-label="Kontrol laboratorium"
        >
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <fieldset className="min-w-0">
              <legend className="text-xs font-medium text-inkSoft">Kurva contoh</legend>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                {CURVES.map((item) => {
                  const active = item.id === state.curveId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      title={item.summary}
                      onClick={() => updateActive({ curveId: item.id })}
                      className={`min-h-[42px] rounded-lg border px-3 text-sm font-medium transition-colors duration-150 ${
                        active
                          ? 'border-accent/50 bg-accent/10 text-ink'
                          : 'border-hairline bg-bgStage text-inkSoft hover:border-hairlineStrong hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="button"
              role="switch"
              aria-checked={state.labels}
              onClick={() => updateActive({ labels: !state.labels })}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2.5 rounded-lg text-sm text-inkSoft transition-colors duration-150 hover:text-ink"
            >
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 items-center rounded-full border transition-colors duration-150 ${
                  state.labels ? 'border-accent/60 bg-accent/30' : 'border-hairlineStrong bg-bgRaised'
                }`}
              >
                <span
                  className={`absolute h-3.5 w-3.5 rounded-full transition-transform duration-150 ${
                    state.labels ? 'translate-x-[17px] bg-accent' : 'translate-x-[3px] bg-inkDim'
                  }`}
                />
              </span>
              <span>Label grafik</span>
            </button>
          </div>

          <div className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
            {mode === 'derivative' ? (
              <>
                <SliderControl
                  id="lab-t"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      Waktu <Tex tex="t" />
                    </span>
                  }
                  valueText={`${fmt2(state.t)} s`}
                  ariaLabel="Waktu t dalam detik"
                  min={0}
                  max={8}
                  step={0.05}
                  value={state.t}
                  onChange={(value) => updateActive({ t: value })}
                  minLabel="0 s"
                  maxLabel="8 s"
                />
                <SliderControl
                  id="lab-dt"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      Selang <Tex tex={r`\Delta t`} />
                    </span>
                  }
                  valueText={`${fmt2(state.dt)} s`}
                  ariaLabel="Selang waktu Delta t dalam detik"
                  min={0.05}
                  max={4}
                  step={0.05}
                  value={state.dt}
                  onChange={(value) => updateActive({ dt: value })}
                  minLabel="0,05 s"
                  maxLabel="4,0 s"
                  presets={DT_PRESETS.map((preset) => (
                    <PresetButton
                      key={preset.value}
                      active={Math.abs(state.dt - preset.value) < 1e-9}
                      onClick={() => updateActive({ dt: preset.value })}
                      ariaLabel={`Preset selang ${preset.label}`}
                    >
                      {preset.label}
                    </PresetButton>
                  ))}
                />
                <SliderControl
                  id="lab-k"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      Skala <Tex tex="k" />
                    </span>
                  }
                  valueText={fmt2(state.k)}
                  ariaLabel="Skala k"
                  min={0.2}
                  max={2}
                  step={0.05}
                  value={state.k}
                  onChange={(value) => updateActive({ k: value })}
                  minLabel="0,20"
                  maxLabel="2,00"
                />
              </>
            ) : (
              <>
                <SliderControl
                  id="lab-t"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      Batas atas <Tex tex="t" />
                    </span>
                  }
                  valueText={`${fmt2(state.t)} s`}
                  ariaLabel="Batas atas t dalam detik"
                  min={0.5}
                  max={12}
                  step={0.05}
                  value={state.t}
                  onChange={(value) => updateActive({ t: value })}
                  minLabel="0,5 s"
                  maxLabel="12 s"
                />
                <SliderControl
                  id="lab-n"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      Jumlah balok <Tex tex="N" />
                    </span>
                  }
                  valueText={String(state.n)}
                  ariaLabel="Jumlah balok N"
                  min={2}
                  max={64}
                  step={1}
                  value={state.n}
                  onChange={(value) => updateActive({ n: Math.round(value) })}
                  minLabel="2"
                  maxLabel="64"
                  presets={N_PRESETS.map((preset) => (
                    <PresetButton
                      key={preset}
                      active={state.n === preset}
                      onClick={() => updateActive({ n: preset })}
                      ariaLabel={`Preset ${preset} balok`}
                    >
                      {preset}
                    </PresetButton>
                  ))}
                />
                <SliderControl
                  id="lab-k"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      Skala <Tex tex="k" />
                    </span>
                  }
                  valueText={fmt2(state.k)}
                  ariaLabel="Skala k"
                  min={0.2}
                  max={2}
                  step={0.05}
                  value={state.k}
                  onChange={(value) => updateActive({ k: value })}
                  minLabel="0,20"
                  maxLabel="2,00"
                />
              </>
            )}
          </div>

          {mode === 'integral' ? (
            <fieldset className="mt-4">
              <legend className="text-xs font-medium text-inkSoft">Aturan titik sampel</legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:inline-grid sm:auto-cols-max sm:grid-flow-col">
                {RIEMANN_METHODS.map((item) => {
                  const active = state.method === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => updateActive({ method: item.id })}
                      className={`min-h-[42px] rounded-lg border px-3.5 text-sm font-medium transition-colors duration-150 ${
                        active
                          ? 'border-accent/50 bg-accent/10 text-ink'
                          : 'border-hairline bg-bgStage text-inkSoft hover:border-hairlineStrong hover:text-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-inkDim">
                Kiri mengambil tinggi dari ujung kiri balok, Tengah dari titik tengah, Kanan dari ujung kanan. Bandingkan galatnya di kartu KPI.
              </p>
            </fieldset>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-hairline pt-2 text-[11.5px] text-inkDim">
            <span>URL di bilah alamat diperbarui otomatis—salin untuk membagikan tampilan ini.</span>
            <button
              type="button"
              onClick={resetControls}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-xs text-inkDim transition-colors duration-150 hover:bg-bgStage hover:text-ink"
            >
              <LucideIcon name="RotateCcw" size={13} />
              Reset kontrol
            </button>
          </div>
        </section>

        {/* Kanvas interaktif */}
        <section
          className="min-w-0 rounded-xl border border-hairline bg-bgCard p-3 sm:p-5"
          aria-label="Grafik interaktif"
        >
          <LabCanvas mode={mode} display={state} legend={LEGENDS[mode]} />
        </section>

        <KpiStrip items={kpiItems} />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] xl:items-start">
          <EquationPanel
            mode={mode}
            curve={curve}
            k={state.k}
            t={state.t}
            dt={state.dt}
            n={state.n}
            method={state.method}
          />
          <PairedChart mode={mode} curveId={state.curveId} k={state.k} t={state.t} />
        </div>
      </div>
    </div>
  );
}
