import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from './data/chapters.js';
import { MECHANICAL_LAB_URL } from './data/bridge.js';
import { parseRoute, serializeLab } from './lib/route.js';
import { clearProgress, emptyProgress, loadProgress, saveProgress } from './lib/storage.js';
import { useIsDesktop } from './lib/useMediaQuery.js';
import Sidebar from './components/Sidebar.jsx';
import MobileChrome from './components/MobileChrome.jsx';
import ChapterView from './components/ChapterView.jsx';
import LabView from './components/LabView.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import LucideIcon from './components/LucideIcon.jsx';

function readRoute() {
  if (typeof window === 'undefined') return { type: 'chapter', id: 0 };
  return parseRoute(window.location.hash);
}

/**
 * Akar aplikasi Calculus-Lab: routing hash, progres localStorage, dan kerangka responsif.
 */
export default function App() {
  const isDesktop = useIsDesktop();
  const [route, setRoute] = useState(readRoute);
  const [progress, setProgress] = useState(loadProgress);
  const mainRef = useRef(null);

  // Simpan progres setiap berubah (aman: dibungkus try/catch di storage.js).
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Sinkronkan rute saat hash berubah (klik tautan bab/lab, tombol back/forward).
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const sync = () => {
      setRoute(readRoute());
      window.scrollTo(0, 0);
      if (mainRef.current) mainRef.current.focus({ preventScroll: true });
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  // Judul dokumen mengikuti rute aktif.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (route.type === 'chapter') {
      const chapter = CHAPTERS[route.id] || CHAPTERS[0];
      document.title = `Bab ${chapter.id}: ${chapter.title} — Calculus-Lab`;
    } else {
      document.title = `${route.mode === 'integral' ? 'Eksplorator Integral' : 'Eksplorator Turunan'} — Calculus-Lab`;
    }
  }, [route]);

  const toggleComplete = useCallback((chapterId) => {
    setProgress((prev) => {
      const has = prev.completed.includes(chapterId);
      const completed = has
        ? prev.completed.filter((id) => id !== chapterId)
        : [...prev.completed, chapterId].sort((a, b) => a - b);
      return { ...prev, completed };
    });
  }, []);

  const answerQuiz = useCallback((questionId, optionIndex) => {
    setProgress((prev) => ({
      ...prev,
      quiz: { ...prev.quiz, [questionId]: optionIndex },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    clearProgress();
    setProgress(emptyProgress());
  }, []);

  // Perubahan kontrol lab: perbarui state + ganti hash tanpa menambah riwayat.
  const changeLab = useCallback((nextLab) => {
    const clean = {
      mode: nextLab.mode === 'integral' ? 'integral' : 'derivative',
      derivative: nextLab.derivative,
      integral: nextLab.integral,
    };
    setRoute({ type: 'lab', ...clean });
    if (typeof window !== 'undefined') {
      const hash = serializeLab(clean);
      if (window.location.hash !== hash) {
        window.history.replaceState(null, '', hash);
      }
    }
  }, []);

  const chapter = route.type === 'chapter' ? CHAPTERS[route.id] || CHAPTERS[0] : null;
  const boundaryKey = route.type === 'chapter' ? `bab-${route.id}` : 'lab';

  return (
    <div className="min-h-screen bg-bgDeep text-ink">
      <button
        type="button"
        onClick={() => {
          if (mainRef.current) mainRef.current.focus();
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:border focus:border-accent/50 focus:bg-bgRaised focus:px-3 focus:py-2 focus:text-sm focus:text-ink"
      >
        Lewati ke konten utama
      </button>

      {isDesktop ? (
        <Sidebar route={route} chapters={CHAPTERS} progress={progress} onReset={resetProgress} />
      ) : (
        <MobileChrome route={route} chapters={CHAPTERS} progress={progress} onReset={resetProgress} />
      )}

      <div className={isDesktop ? 'pl-[272px]' : ''}>
        <main
          ref={mainRef}
          id="konten"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1180px] px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-10"
        >
          <ErrorBoundary key={boundaryKey}>
            {route.type === 'chapter' ? (
              <ChapterView
                chapter={chapter}
                chapters={CHAPTERS}
                progress={progress}
                onToggleComplete={toggleComplete}
                onAnswerQuiz={answerQuiz}
              />
            ) : (
              <LabView lab={route} onChangeLab={changeLab} />
            )}
          </ErrorBoundary>
        </main>

        <footer className="mx-auto w-full max-w-[1180px] px-4 pb-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5 border-t border-hairline pt-4 text-xs leading-relaxed text-inkDim sm:flex-row sm:items-center sm:justify-between">
            <p>Calculus-Lab — buku teori kalkulus interaktif berbahasa Indonesia.</p>
            <a
              href={MECHANICAL_LAB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] w-fit items-center gap-1.5 text-accent transition-colors duration-150 hover:underline"
            >
              Pendamping resmi Mechanical-Lab
              <LucideIcon name="ExternalLink" size={13} />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
