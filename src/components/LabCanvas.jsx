import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EASE_DURATION_MS, easeOutCubic, getCurve } from '../math/calculus.js';
import { fmt2 } from '../lib/format.js';
import { usePrefersReducedMotion } from '../lib/useMediaQuery.js';
import { prepareCanvas, clampNumber } from '../canvas/draw.js';
import { drawDerivativeScene, drawIntegralScene } from '../canvas/scene.js';
import { findHit } from '../canvas/inspect.js';

/**
 * Tinggi kanvas (px) menyesuaikan lebar agar area plot tetap lega di ponsel 320px.
 * @param {number} width
 */
function heightForWidth(width) {
  if (width < 420) return 420;
  if (width < 560) return 370;
  return 350;
}

/**
 * Nilai target yang perlu dianimasikan/digambar untuk tiap mode.
 * @param {{ curveId: string, k: number, t: number, dt?: number, n?: number, method?: string, labels: boolean }} display
 * @param {'derivative' | 'integral'} mode
 */
function pickTarget(display, mode) {
  if (mode === 'derivative') {
    return {
      curveId: display.curveId,
      k: display.k,
      t: display.t,
      dt: display.dt,
      labels: Boolean(display.labels),
    };
  }
  return {
    curveId: display.curveId,
    k: display.k,
    t: display.t,
    n: display.n,
    method: display.method,
    labels: Boolean(display.labels),
  };
}

/**
 * @param {{ item: { kind?: 'line' | 'box', color: string, label: string, dash?: boolean, thin?: boolean } }} props
 */
function LegendSwatch({ item }) {
  if (item.kind === 'box') {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-2.5 w-2.5 shrink-0 rounded-[3px]"
        style={{ backgroundColor: item.color, opacity: 0.6, boxShadow: `inset 0 0 0 1px ${item.color}` }}
      />
    );
  }
  return (
    <svg aria-hidden="true" width="20" height="6" viewBox="0 0 20 6" className="shrink-0">
      <line
        x1="1"
        y1="3"
        x2="19"
        y2="3"
        stroke={item.color}
        strokeWidth={item.thin ? 1.6 : 2.4}
        strokeDasharray={item.dash ? '4 3' : undefined}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Pembungkus canvas 2D interaktif:
 *  - DPR maks 2; hanya menggambar ulang saat ukuran berubah, kontrol berubah (easing ≤170 ms), hover, atau font siap.
 *  - Tidak ada setState di dalam loop rAF; rAF berhenti total begitu nilai tampilan mencapai target.
 *  - Tooltip role="status" muncul saat hover (mouse) atau ketuk (sentuh), hilang saat keluar / ketuk area kosong.
 *
 * @param {{ mode: 'derivative' | 'integral', display: Record<string, any>, legend?: any[] }} props
 */
export default function LabCanvas({ mode, display, legend = [] }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const boxRef = useRef(box);
  boxRef.current = box;

  const target = pickTarget(display, mode);
  const targetRef = useRef(target);
  targetRef.current = target;

  const displayRef = useRef(/** @type {Record<string, any> | null} */ (null));
  const animRef = useRef(/** @type {{ from: any, to: any, start: number, duration: number } | null} */ (null));
  const rafRef = useRef(0);
  const regionsRef = useRef(/** @type {import('../canvas/inspect.js').HitRegion[]} */ ([]));
  const highlightRef = useRef(/** @type {string | null} */ (null));
  const drawRef = useRef(() => {});
  const reducedMotion = usePrefersReducedMotion();

  const [hover, setHover] = useState(/** @type {{ id: string, title: string, text: string, x: number, y: number } | null} */ (null));
  const hoverRef = useRef(hover);
  const [pinned, setPinned] = useState(/** @type {{ id: string, title: string, text: string, x: number, y: number } | null} */ (null));
  const pinnedRef = useRef(pinned);

  const targetSig =
    mode === 'derivative'
      ? `${mode}|${target.curveId}|${target.k}|${target.t}|${target.dt}|${target.labels}`
      : `${mode}|${target.curveId}|${target.k}|${target.t}|${target.n}|${target.method}|${target.labels}`;

  // Fungsi gambar murni-imperatif: membaca ref, tidak pernah memanggil setState.
  const drawNow = useCallback(() => {
    const canvas = canvasRef.current;
    const { w, h } = boxRef.current;
    if (!canvas || w < 10 || h < 10) return;
    const ctx = prepareCanvas(canvas, w, h);
    if (!ctx) return;
    const disp = displayRef.current;
    if (!disp) return;
    const labels = Boolean(disp.labels);
    const result =
      mode === 'derivative'
        ? drawDerivativeScene(ctx, w, h, {
            display: { curveId: disp.curveId, k: disp.k, t: disp.t, dt: disp.dt },
            labels,
            highlightId: highlightRef.current,
          })
        : drawIntegralScene(ctx, w, h, {
            display: { curveId: disp.curveId, k: disp.k, t: disp.t, n: disp.n, method: disp.method },
            labels,
            highlightId: highlightRef.current,
          });
    regionsRef.current = result.regions;
  }, [mode]);

  const drawNowRef = useRef(drawNow);
  useLayoutEffect(() => {
    drawNowRef.current = drawNow;
    drawRef.current = () => drawNowRef.current();
  }, [drawNow]);

  // Ukur lebar kontainer (ResizeObserver) dan tentukan tinggi kanvas.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const applyWidth = (width) => {
      if (!(width > 0)) return;
      const h = heightForWidth(width);
      setBox((prev) => (Math.abs(prev.w - width) < 0.5 && prev.h === h ? prev : { w: width, h }));
    };
    applyWidth(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) applyWidth(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Gambar ulang saat ukuran atau mode berubah.
  useEffect(() => {
    drawRef.current();
  }, [box.w, box.h, mode]);

  // Easing tipis 170 ms untuk perubahan angka slider/preset; berhenti total setelah selesai.
  useEffect(() => {
    const to = { ...targetRef.current };
    const keys = mode === 'derivative' ? ['t', 'k', 'dt'] : ['t', 'k'];
    const prev = displayRef.current;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    cancelAnimationFrame(rafRef.current);

    if (!prev) {
      displayRef.current = to;
      animRef.current = null;
      drawRef.current();
      return undefined;
    }

    // Jika animasi sebelumnya belum selesai, lanjutkan dari nilai tampilan saat ini.
    let from = prev;
    const running = animRef.current;
    if (running) {
      const u = Math.min(1, Math.max(0, (now - running.start) / running.duration));
      const e = easeOutCubic(u);
      const current = { ...prev };
      for (const key of keys) {
        const a = running.from[key];
        const b = running.to[key];
        if (Number.isFinite(a) && Number.isFinite(b)) current[key] = a + (b - a) * e;
      }
      from = current;
    }

    const base = {
      ...from,
      curveId: to.curveId,
      n: to.n,
      method: to.method,
      labels: to.labels,
    };
    for (const key of keys) {
      if (!Number.isFinite(base[key])) base[key] = to[key];
    }
    const needsEase = keys.some((key) => Math.abs(base[key] - to[key]) > 1e-9);

    if (reducedMotion || !needsEase) {
      displayRef.current = to;
      animRef.current = null;
      drawRef.current();
      return undefined;
    }

    const start = now;
    const duration = EASE_DURATION_MS;
    animRef.current = { from: base, to, start, duration };
    displayRef.current = base;
    drawRef.current();

    const tick = (time) => {
      const active = animRef.current;
      if (!active) return;
      const u = Math.min(1, Math.max(0, (time - active.start) / active.duration));
      const e = easeOutCubic(u);
      const current = { ...active.to };
      for (const key of keys) {
        current[key] = active.from[key] + (active.to[key] - active.from[key]) * e;
      }
      displayRef.current = current;
      drawRef.current();
      if (u < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        animRef.current = null;
        displayRef.current = { ...active.to };
        drawRef.current();
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, target.curveId, target.k, target.t, target.dt, target.n, target.method, target.labels, reducedMotion]);

  // Bersihkan tooltip saat parameter berubah agar teks tidak basi.
  useEffect(() => {
    hoverRef.current = null;
    pinnedRef.current = null;
    setHover(null);
    setPinned(null);
  }, [targetSig]);

  // Sorotan tipis mengikuti region aktif.
  const activeId = hover?.id ?? pinned?.id ?? null;
  useEffect(() => {
    highlightRef.current = activeId;
    drawRef.current();
  }, [activeId]);

  // Gambar ulang setelah font web siap (metrik teks kanvas lebih akurat).
  useEffect(() => {
    let cancelled = false;
    const fonts = typeof document !== 'undefined' ? document.fonts : null;
    if (fonts && fonts.ready) {
      fonts.ready.then(() => {
        if (!cancelled) drawRef.current();
      });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const locate = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const hitAt = (x, y) => {
    const region = findHit(regionsRef.current, x, y);
    return region ? { id: region.id, title: region.title, text: region.text, x, y } : null;
  };

  const handlePointerMove = (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    const { x, y } = locate(event);
    const hit = hitAt(x, y);
    const current = hoverRef.current;
    if (hit) {
      if (!current || current.id !== hit.id) {
        hoverRef.current = hit;
        setHover(hit);
      }
    } else if (current) {
      hoverRef.current = null;
      setHover(null);
    }
    if (event.currentTarget && event.currentTarget.style) {
      event.currentTarget.style.cursor = hit ? 'pointer' : 'default';
    }
  };

  const handlePointerLeave = (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    if (hoverRef.current) {
      hoverRef.current = null;
      setHover(null);
    }
    if (event.currentTarget && event.currentTarget.style) {
      event.currentTarget.style.cursor = 'default';
    }
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const { x, y } = locate(event);
    const hit = hitAt(x, y);
    const current = pinnedRef.current;
    if (hit) {
      if (current && current.id === hit.id) {
        pinnedRef.current = null;
        setPinned(null);
      } else {
        pinnedRef.current = hit;
        setPinned(hit);
      }
    } else if (current) {
      pinnedRef.current = null;
      setPinned(null);
    }
    if (event.pointerType && event.pointerType !== 'mouse') {
      hoverRef.current = null;
      setHover(null);
    }
  };

  const curve = getCurve(target.curveId);
  const ariaLabel =
    mode === 'derivative'
      ? `Grafik eksplorator turunan untuk kurva ${curve.label}. Waktu t ${fmt2(target.t)} detik, selang Delta t ${fmt2(target.dt)} detik, skala k ${fmt2(target.k)}. Menampilkan kurva m(t), garis sekan, garis singgung, segitiga perubahan, dan tangki mini.`
      : `Grafik eksplorator integral untuk kurva ${curve.label}. Batas atas t ${fmt2(target.t)} detik, ${target.n} balok Riemann, aturan ${target.method}, skala k ${fmt2(target.k)}. Menampilkan kurva laju, luas eksak bertanda, balok Riemann, garis batas t, dan tangki mini.`;

  const active = hover ?? pinned;
  const tipW = Math.min(280, Math.max(160, box.w - 16));
  let tipStyle = null;
  if (active && box.w > 0) {
    const left =
      active.x > box.w * 0.55 ? active.x - 14 - tipW : active.x + 14;
    const clampedLeft = clampNumber(left, 8, Math.max(8, box.w - tipW - 8));
    const vertical =
      active.y > box.h * 0.52
        ? { bottom: clampNumber(box.h - active.y + 14, 8, Math.max(8, box.h - 80)) }
        : { top: clampNumber(active.y + 14, 8, Math.max(8, box.h - 100)) };
    tipStyle = { width: tipW, left: clampedLeft, ...vertical };
  }

  return (
    <div className="min-w-0">
      <div ref={wrapRef} className="relative w-full select-none">
        <canvas
          ref={canvasRef}
          data-lab-canvas="true"
          role="img"
          aria-label={ariaLabel}
          className="block w-full rounded-[10px] border border-hairline bg-bgStage"
          style={{ height: `${box.h || 380}px`, touchAction: 'manipulation' }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerCancel={handlePointerLeave}
        />
        {active && tipStyle ? (
          <div
            role="status"
            aria-live="polite"
            data-canvas-tooltip="true"
            data-tooltip-id={active.id}
            className="pointer-events-none absolute z-20 rounded-lg border border-hairlineStrong bg-bgRaised px-3 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
            style={tipStyle}
          >
            <div className="text-[12px] font-semibold leading-snug text-ink">{active.title}</div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-inkSoft">{active.text}</p>
          </div>
        ) : null}
      </div>

      {legend.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-inkDim">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-2">
              <LegendSwatch item={item} />
              {item.label}
            </span>
          ))}
        </div>
      ) : null}
      <p className="mt-2 text-[11.5px] leading-relaxed text-inkDim">
        Arahkan kursor atau ketuk elemen grafik untuk melihat penjelasan. Grafik hanya bergerak saat kamu mengubah kontrol, lalu diam.
      </p>
    </div>
  );
}
