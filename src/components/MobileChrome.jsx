import { useEffect, useRef } from 'react';
import LucideIcon from './LucideIcon.jsx';
import { BrandMark } from './Sidebar.jsx';

/**
 * Header sticky + chip navigasi horizontal untuk layar < 1024px.
 * @param {{ route: any, chapters: any[], progress: { completed: number[], quiz: Record<string, number> }, onReset: () => void }} props
 */
export default function MobileChrome({ route, chapters, progress, onReset }) {
  const completed = new Set(progress.completed);
  const doneCount = chapters.filter((chapter) => completed.has(chapter.id)).length;
  const activeChapter = route.type === 'chapter' ? route.id : null;
  const activeLabMode = route.type === 'lab' ? route.mode : null;
  const navRef = useRef(null);
  const routeKey = route.type === 'chapter' ? `bab-${route.id}` : `lab-${route.mode}`;

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const active = nav.querySelector('[aria-current="page"]');
    if (!active) return;
    const left = active.offsetLeft - nav.clientWidth / 2 + active.clientWidth / 2;
    nav.scrollTo({ left: Math.max(0, left), behavior: 'auto' });
  }, [routeKey]);

  const chipBase =
    'inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[13px] leading-none transition-colors duration-150';
  const chipActive = 'border-accent/50 bg-accent/10 text-ink';
  const chipIdle = 'border-hairline bg-bgCard text-inkSoft hover:border-hairlineStrong hover:text-ink';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-bgStage lg:hidden">
      <div className="flex h-14 items-center justify-between gap-3 px-4">
        <a href="#bab-0" className="flex min-h-[40px] items-center gap-2.5">
          <BrandMark />
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-ink">Calculus-Lab</span>
            <span className="text-[11px] text-inkDim">Kalkulus untuk teknik mesin</span>
          </span>
        </a>
        <div className="flex items-center gap-1">
          <span
            className="rounded-full border border-hairline px-2.5 py-1 font-mono text-[11px] tabular-nums text-inkSoft"
            aria-label={`Progres ${doneCount} dari ${chapters.length} bab`}
          >
            {doneCount}/{chapters.length}
          </span>
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset progres belajar"
            title="Reset progres"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-inkDim transition-colors duration-150 hover:bg-bgCard hover:text-ink"
          >
            <LucideIcon name="RotateCcw" size={16} />
          </button>
        </div>
      </div>

      <nav
        ref={navRef}
        aria-label="Navigasi bab dan laboratorium"
        className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2.5"
      >
        <a
          href="#lab?mode=derivative"
          aria-current={activeLabMode === 'derivative' ? 'page' : undefined}
          className={`${chipBase} ${activeLabMode === 'derivative' ? chipActive : chipIdle}`}
        >
          <LucideIcon name="ChartLine" size={15} className={activeLabMode === 'derivative' ? 'text-accent' : 'text-inkDim'} />
          Lab Turunan
        </a>
        <a
          href="#lab?mode=integral"
          aria-current={activeLabMode === 'integral' ? 'page' : undefined}
          className={`${chipBase} ${activeLabMode === 'integral' ? chipActive : chipIdle}`}
        >
          <LucideIcon name="ChartArea" size={15} className={activeLabMode === 'integral' ? 'text-accent' : 'text-inkDim'} />
          Lab Integral
        </a>
        <span aria-hidden="true" className="mx-0.5 my-auto h-5 w-px shrink-0 bg-hairlineStrong" />
        {chapters.map((chapter) => {
          const active = activeChapter === chapter.id;
          const done = completed.has(chapter.id);
          return (
            <a
              key={chapter.id}
              href={`#bab-${chapter.id}`}
              aria-current={active ? 'page' : undefined}
              className={`${chipBase} ${active ? chipActive : chipIdle}`}
            >
              <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-accent' : 'text-inkDim'}`}>
                {chapter.id}
              </span>
              {chapter.shortTitle}
              {done ? <LucideIcon name="Check" size={13} className="text-pos" /> : null}
              {done ? <span className="sr-only">Selesai</span> : null}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
