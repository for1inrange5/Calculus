import LucideIcon from './LucideIcon.jsx';

/**
 * Logo kecil Calculus-Lab (tanda integral).
 * @param {{ className?: string }} props
 */
export function BrandMark({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-hairlineStrong bg-bgCard font-mono text-[19px] leading-none text-accent ${className}`}
    >
      ∫
    </span>
  );
}

/**
 * Sidebar navigasi bab untuk desktop (>= 1024px).
 * @param {{ route: any, chapters: any[], progress: { completed: number[], quiz: Record<string, number> }, onReset: () => void }} props
 */
export default function Sidebar({ route, chapters, progress, onReset }) {
  const completed = new Set(progress.completed);
  const doneCount = chapters.filter((chapter) => completed.has(chapter.id)).length;
  const activeChapter = route.type === 'chapter' ? route.id : null;
  const activeLabMode = route.type === 'lab' ? route.mode : null;
  const percent = chapters.length ? (doneCount / chapters.length) * 100 : 0;

  const baseItem =
    'group flex min-h-[42px] items-center gap-2.5 rounded-lg border px-2.5 py-2 text-sm transition-colors duration-150';
  const activeItem = 'border-hairlineStrong bg-bgRaised text-ink';
  const idleItem = 'border-transparent text-inkSoft hover:bg-bgCard hover:text-ink';

  return (
    <aside
      className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-hairline bg-bgStage lg:flex"
      aria-label="Navigasi samping"
    >
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <BrandMark />
        <div className="min-w-0">
          <a
            href="#bab-0"
            className="inline-flex min-h-[40px] items-center rounded text-[15px] font-semibold leading-tight tracking-tight text-ink"
          >
            Calculus-Lab
          </a>
          <p className="mt-0.5 text-[11.5px] leading-tight text-inkDim">Kalkulus untuk teknik mesin</p>
        </div>
      </div>

      <div className="px-5 pb-4">
        <div className="flex items-center justify-between text-[11.5px] text-inkSoft">
          <span>Progres belajar</span>
          <span className="font-mono tabular-nums text-ink">
            {doneCount}/{chapters.length}
          </span>
        </div>
        <div
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bgRaised"
          role="progressbar"
          aria-label="Progres belajar"
          aria-valuemin={0}
          aria-valuemax={chapters.length}
          aria-valuenow={doneCount}
        >
          <div
            className="h-full rounded-full bg-pos transition-[width] duration-200"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 pb-3" aria-label="Navigasi bab">
        <div className="px-2 pb-1.5 pt-1 text-[11px] font-medium text-inkDim">Bab teori</div>
        <ul className="space-y-0.5">
          {chapters.map((chapter) => {
            const active = activeChapter === chapter.id;
            const done = completed.has(chapter.id);
            return (
              <li key={chapter.id}>
                <a
                  href={`#bab-${chapter.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={`${baseItem} ${active ? activeItem : idleItem}`}
                >
                  <span
                    className={`w-5 shrink-0 text-center font-mono text-[11px] tabular-nums ${
                      active ? 'text-accent' : 'text-inkDim'
                    }`}
                  >
                    {chapter.id}
                  </span>
                  <span className="min-w-0 flex-1 leading-snug">{chapter.shortTitle}</span>
                  {done ? (
                    <>
                      <LucideIcon name="Check" size={14} className="shrink-0 text-pos" />
                      <span className="sr-only">Selesai</span>
                    </>
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="px-2 pb-1.5 pt-4 text-[11px] font-medium text-inkDim">Laboratorium grafik</div>
        <ul className="space-y-0.5">
          <li>
            <a
              href="#lab?mode=derivative"
              aria-current={activeLabMode === 'derivative' ? 'page' : undefined}
              className={`${baseItem} ${activeLabMode === 'derivative' ? activeItem : idleItem}`}
            >
              <LucideIcon
                name="ChartLine"
                size={16}
                className={activeLabMode === 'derivative' ? 'shrink-0 text-accent' : 'shrink-0 text-inkDim'}
              />
              <span className="min-w-0 flex-1 leading-snug">Eksplorator Turunan</span>
            </a>
          </li>
          <li>
            <a
              href="#lab?mode=integral"
              aria-current={activeLabMode === 'integral' ? 'page' : undefined}
              className={`${baseItem} ${activeLabMode === 'integral' ? activeItem : idleItem}`}
            >
              <LucideIcon
                name="ChartArea"
                size={16}
                className={activeLabMode === 'integral' ? 'shrink-0 text-accent' : 'shrink-0 text-inkDim'}
              />
              <span className="min-w-0 flex-1 leading-snug">Eksplorator Integral</span>
            </a>
          </li>
        </ul>
      </nav>

      <div className="border-t border-hairline p-3">
        <button
          type="button"
          onClick={onReset}
          className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-2.5 text-xs text-inkDim transition-colors duration-150 hover:bg-bgCard hover:text-ink"
        >
          <LucideIcon name="RotateCcw" size={14} />
          Reset progres
        </button>
        <p className="px-2.5 pt-1 text-[11px] leading-snug text-inkDim">
          Progres tersimpan di browser ini saja.
        </p>
      </div>
    </aside>
  );
}
