import RichText from './RichText.jsx';
import Tex from './Tex.jsx';
import BridgeTable from './BridgeTable.jsx';
import LucideIcon from './LucideIcon.jsx';
import { buildLabHref } from '../lib/route.js';
import { MECHANICAL_LAB_URL } from '../data/bridge.js';

const CALLOUT_STYLE = {
  idea: { icon: 'Lightbulb', color: 'text-accent' },
  note: { icon: 'Info', color: 'text-inkSoft' },
  engine: { icon: 'Cog', color: 'text-amberTone' },
  warning: { icon: 'TriangleAlert', color: 'text-neg' },
};

/**
 * @param {{ tone?: string, title?: string, text: string }} props
 */
function Callout({ tone = 'note', title, text }) {
  const style = CALLOUT_STYLE[tone] || CALLOUT_STYLE.note;
  return (
    <aside className="my-5 flex gap-3 rounded-xl border border-hairline bg-bgCard px-4 py-3.5">
      <span className={`mt-0.5 shrink-0 ${style.color}`}>
        <LucideIcon name={style.icon} size={17} />
      </span>
      <div className="min-w-0">
        {title ? <p className="text-sm font-semibold leading-snug text-ink">{title}</p> : null}
        <p className={`${title ? 'mt-1' : ''} text-sm leading-7 text-inkSoft`}>
          <RichText text={text} />
        </p>
      </div>
    </aside>
  );
}

/**
 * @param {{ title: string, problem: string, steps: string[], result: string }} props
 */
function WorkedExample({ title, problem, steps, result }) {
  return (
    <div className="my-5 rounded-xl border border-hairline bg-bgCard p-4 sm:p-5">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amberTone/30 bg-amberTone/10 px-2.5 py-1 text-[11px] font-medium text-amberTone">
        Contoh
      </span>
      <h3 className="mt-2.5 text-[15px] font-semibold leading-snug text-ink">{title}</h3>
      <p className="mt-1.5 text-sm leading-7 text-inkSoft">
        <RichText text={problem} />
      </p>
      <ol className="mt-3.5 space-y-2.5">
        {steps.map((step, index) => (
          <li key={index} className="flex gap-2.5 text-sm leading-7 text-inkSoft">
            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-hairlineStrong bg-bgStage font-mono text-[10px] tabular-nums text-accent">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <RichText text={step} />
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-4 rounded-lg border border-pos/30 bg-pos/10 px-3.5 py-3">
        <div className="text-[11px] font-medium text-pos">Hasil</div>
        <div className="mt-1 text-sm leading-7 text-ink">
          <RichText text={result} />
        </div>
      </div>
    </div>
  );
}

/**
 * @param {{ block: any }} props
 */
function Block({ block }) {
  switch (block.type) {
    case 'lead':
      return (
        <p className="mb-4 text-[16px] leading-8 text-ink sm:text-[16.5px]">
          <RichText text={block.text} />
        </p>
      );
    case 'p':
      return (
        <p className="my-3.5 break-words text-[15px] leading-7 text-inkSoft">
          <RichText text={block.text} />
        </p>
      );
    case 'h':
      return (
        <h3 className="mb-3 mt-8 flex items-center gap-2.5 text-[17px] font-semibold leading-snug tracking-tight text-ink sm:text-lg">
          <span aria-hidden="true" className="h-4 w-1 shrink-0 rounded-full bg-accent/70" />
          <span className="min-w-0">
            <RichText text={block.text} />
          </span>
        </h3>
      );
    case 'formula':
      return (
        <figure className="my-5 min-w-0 rounded-xl border border-hairline bg-bgCard px-3 py-4 sm:px-5">
          <Tex display tex={block.tex} />
          {block.caption ? (
            <figcaption className="mt-2 text-center text-xs leading-relaxed text-inkDim">
              <RichText text={block.caption} />
            </figcaption>
          ) : null}
        </figure>
      );
    case 'callout':
      return <Callout tone={block.tone} title={block.title} text={block.text} />;
    case 'list': {
      const ordered = Boolean(block.ordered);
      const ListTag = ordered ? 'ol' : 'ul';
      return (
        <ListTag className="my-4 space-y-2.5">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-3 text-[15px] leading-7 text-inkSoft">
              {ordered ? (
                <span className="mt-1 w-4 shrink-0 font-mono text-[11px] tabular-nums text-accent">
                  {index + 1}.
                </span>
              ) : (
                <span aria-hidden="true" className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
              )}
              <span className="min-w-0 flex-1">
                <RichText text={item} />
              </span>
            </li>
          ))}
        </ListTag>
      );
    }
    case 'steps':
      return (
        <ol className="my-5 space-y-4">
          {block.items.map((item, index) => (
            <li key={index} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
              <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-hairlineStrong bg-bgCard font-mono text-[11px] tabular-nums text-accent">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[14.5px] font-medium leading-6 text-ink">{item.title}</p>
                <p className="mt-1 break-words text-[14.5px] leading-7 text-inkSoft">
                  <RichText text={item.text} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      );
    case 'table':
      return (
        <div className="my-5 overflow-hidden rounded-xl border border-hairline bg-bgCard">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-bgStage/60">
                  {block.headers.map((header, index) => (
                    <th
                      key={index}
                      scope="col"
                      className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-[12px] font-medium text-inkSoft"
                    >
                      <RichText text={header} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t border-hairline align-top first:border-t-0">
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        className={`px-3.5 py-3 text-[13.5px] leading-6 ${
                          cellIndex === 0 ? 'font-medium text-ink' : 'text-inkSoft'
                        }`}
                      >
                        <RichText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption ? (
            <p className="border-t border-hairline px-3.5 py-2.5 text-xs leading-relaxed text-inkDim">
              <RichText text={block.caption} />
            </p>
          ) : null}
        </div>
      );
    case 'example':
      return <WorkedExample title={block.title} problem={block.problem} steps={block.steps} result={block.result} />;
    case 'labCta': {
      const href = buildLabHref(block.preset || {});
      const isIntegral = (block.preset || {}).mode === 'integral';
      return (
        <div className="my-4">
          <a
            href={href}
            className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border border-accent/30 bg-accent/10 px-4 py-2.5 text-sm font-medium leading-snug text-accent transition-colors duration-150 hover:border-accent/60 hover:bg-accent/15"
          >
            <LucideIcon name={isIntegral ? 'ChartArea' : 'ChartLine'} size={17} className="shrink-0" />
            <span className="min-w-0">{block.label}</span>
            <LucideIcon name="ArrowUpRight" size={15} className="shrink-0" />
          </a>
        </div>
      );
    }
    case 'actions':
      return (
        <div className="my-5 flex flex-wrap gap-2.5">
          {block.items.map((item, index) => {
            const href = item.preset ? buildLabHref(item.preset) : item.href;
            const primary = item.variant === 'primary';
            const cls = primary
              ? 'inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-accent bg-accent px-4 text-sm font-medium text-bgDeep transition-colors duration-150 hover:bg-accent/90'
              : 'inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-hairlineStrong bg-bgCard px-4 text-sm font-medium text-ink transition-colors duration-150 hover:border-accent/40 hover:text-accent';
            return (
              <a
                key={index}
                href={href}
                {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={cls}
              >
                <LucideIcon name={item.icon || 'ArrowRight'} size={16} className="shrink-0" />
                {item.label}
              </a>
            );
          })}
        </div>
      );
    case 'bridge':
      return <BridgeTable />;
    case 'keyPoints':
      return (
        <aside className="my-6 rounded-xl border border-hairline bg-bgCard p-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <LucideIcon name="ListChecks" size={17} className="text-accent" />
            <h3 className="text-sm font-semibold text-ink">{block.title || 'Yang perlu diingat'}</h3>
          </div>
          <ul className="mt-3.5 space-y-2.5">
            {block.items.map((item, index) => (
              <li key={index} className="flex gap-2.5 text-sm leading-7 text-inkSoft">
                <LucideIcon name="CheckCircle2" size={15} className="mt-1 shrink-0 text-pos" />
                <span className="min-w-0 flex-1">
                  <RichText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </aside>
      );
    default:
      return null;
  }
}

/**
 * @param {{ question: any, index: number, selected: number | undefined, onSelect: (index: number) => void }} props
 */
function QuizCard({ question, index, selected, onSelect }) {
  const answered =
    typeof selected === 'number' && selected >= 0 && selected < question.options.length;
  const correct = answered && selected === question.answer;

  return (
    <div className="rounded-xl border border-hairline bg-bgStage p-4" data-quiz={question.id}>
      <div className="flex gap-3">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairlineStrong bg-bgCard font-mono text-[11px] tabular-nums text-inkSoft">
          {index + 1}
        </span>
        <p className="min-w-0 text-[14.5px] font-medium leading-7 text-ink">
          <RichText text={question.prompt} />
        </p>
      </div>

      <div className="mt-3.5 grid gap-2" role="group" aria-label={`Pilihan jawaban soal ${index + 1}`}>
        {question.options.map((option, optionIndex) => {
          const isSelected = selected === optionIndex;
          const showCorrect = answered && optionIndex === question.answer;
          const showWrong = isSelected && !correct;
          let tone = 'border-hairline bg-bgCard text-inkSoft hover:border-hairlineStrong hover:text-ink';
          if (showCorrect) tone = 'border-pos/50 bg-pos/10 text-ink';
          else if (showWrong) tone = 'border-neg/50 bg-neg/10 text-ink';
          else if (isSelected) tone = 'border-accent/50 bg-accent/10 text-ink';

          return (
            <button
              key={optionIndex}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(optionIndex)}
              className={`flex min-h-[44px] w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left text-sm leading-6 transition-colors duration-150 ${tone}`}
            >
              <span className="mt-0.5 shrink-0 font-mono text-[11px] text-inkDim">
                {String.fromCharCode(65 + optionIndex)}.
              </span>
              <span className="min-w-0 flex-1">
                <RichText text={option} />
              </span>
              {showCorrect ? (
                <LucideIcon name="CheckCircle2" size={16} className="mt-0.5 shrink-0 text-pos" />
              ) : null}
              {showWrong ? (
                <LucideIcon name="XCircle" size={16} className="mt-0.5 shrink-0 text-neg" />
              ) : null}
            </button>
          );
        })}
      </div>

      {answered ? (
        <div
          role="status"
          aria-live="polite"
          className={`mt-3.5 rounded-lg border px-3.5 py-3 ${
            correct ? 'border-pos/30 bg-pos/10' : 'border-amberTone/30 bg-amberTone/10'
          }`}
        >
          <div
            className={`flex items-center gap-2 text-[13px] font-semibold ${
              correct ? 'text-pos' : 'text-amberTone'
            }`}
          >
            <LucideIcon name={correct ? 'CheckCircle2' : 'Info'} size={15} />
            {correct ? 'Tepat.' : 'Belum tepat.'}
          </div>
          <ol className="mt-2 space-y-1.5">
            {question.explanation.map((step, stepIndex) => (
              <li key={stepIndex} className="flex gap-2.5 text-[13px] leading-6 text-inkSoft">
                <span className="mt-0.5 shrink-0 font-mono text-[11px] tabular-nums text-inkDim">
                  {stepIndex + 1}.
                </span>
                <span className="min-w-0 flex-1">
                  <RichText text={step} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Pembaca teori statis untuk satu bab: konten, kuis prediksi, penanda selesai, navigasi bab.
 * @param {{ chapter: any, chapters: any[], progress: { completed: number[], quiz: Record<string, number> }, onToggleComplete: (id: number) => void, onAnswerQuiz: (questionId: string, optionIndex: number) => void }} props
 */
export default function ChapterView({
  chapter,
  chapters,
  progress,
  onToggleComplete,
  onAnswerQuiz,
}) {
  const isCompleted = progress.completed.includes(chapter.id);
  const index = chapters.findIndex((item) => item.id === chapter.id);
  const previous = index > 0 ? chapters[index - 1] : null;
  const next = index >= 0 && index < chapters.length - 1 ? chapters[index + 1] : null;

  return (
    <article className="mx-auto max-w-[820px]">
      <header className="mb-6 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-medium text-accent">
            Bab {chapter.id}
          </span>
          <span className="text-inkDim">± {chapter.minutes} menit baca</span>
          {isCompleted ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-pos/30 bg-pos/10 px-2.5 py-1 text-[11px] font-medium text-pos">
              <LucideIcon name="Check" size={12} />
              Selesai
            </span>
          ) : null}
        </div>
        <h1 className="mt-3 text-[26px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px] lg:text-[34px]">
          {chapter.title}
        </h1>
        <p className="mt-2.5 max-w-[65ch] text-[15px] leading-7 text-inkDim">{chapter.summary}</p>
      </header>

      <div>
        {chapter.blocks.map((block, blockIndex) => (
          <Block key={blockIndex} block={block} />
        ))}
      </div>

      {chapter.quiz.length > 0 ? (
        <section
          className="mt-10 rounded-xl border border-hairline bg-bgCard p-4 sm:p-6"
          aria-labelledby="quiz-heading"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairlineStrong bg-bgStage text-accent">
              <LucideIcon name="Target" size={18} />
            </span>
            <div className="min-w-0">
              <h2 id="quiz-heading" className="text-base font-semibold text-ink">
                Prediksi lalu Buktikan
              </h2>
              <p className="mt-1 text-[13px] leading-6 text-inkDim">
                Jawab dulu dengan nalarmu sebelum melihat penjelasan. Umpan balik dan langkah pengerjaannya muncul langsung setelah kamu memilih.
              </p>
            </div>
          </div>
          <div className="mt-5 space-y-4">
            {chapter.quiz.map((question, questionIndex) => (
              <QuizCard
                key={question.id}
                question={question}
                index={questionIndex}
                selected={progress.quiz[question.id]}
                onSelect={(optionIndex) => onAnswerQuiz(question.id, optionIndex)}
              />
            ))}
          </div>
        </section>
      ) : null}

      <footer className="mt-10 border-t border-hairline pt-6">
        <div className="flex flex-col gap-4 rounded-xl border border-hairline bg-bgCard p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">
              {isCompleted ? 'Bab ini sudah ditandai selesai.' : 'Sudah paham bab ini?'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-inkDim">
              {isCompleted
                ? 'Kamu bisa menandai belum selesai kapan pun untuk mengulang.'
                : 'Tandai selesai agar progresmu tercatat di browser ini.'}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={isCompleted}
            onClick={() => onToggleComplete(chapter.id)}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors duration-150 ${
              isCompleted
                ? 'border-pos/40 bg-pos/10 text-pos hover:border-pos/60'
                : 'border-hairlineStrong bg-bgRaised text-ink hover:border-accent/50 hover:text-accent'
            }`}
          >
            <LucideIcon name={isCompleted ? 'CheckCircle2' : 'Circle'} size={16} />
            {isCompleted ? 'Tandai belum selesai' : 'Tandai bab ini selesai'}
          </button>
        </div>

        <nav className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="Navigasi antar bab">
          {previous ? (
            <a
              href={`#bab-${previous.id}`}
              className="flex min-h-[64px] flex-col justify-center rounded-xl border border-hairline bg-bgPage px-4 py-3 transition-colors duration-150 hover:border-hairlineStrong hover:bg-bgCard"
            >
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-inkDim">
                <LucideIcon name="ChevronLeft" size={14} />
                Bab sebelumnya
              </span>
              <span className="mt-1 text-sm font-medium text-ink">
                {previous.id}. {previous.shortTitle}
              </span>
            </a>
          ) : (
            <span aria-hidden="true" className="hidden sm:block" />
          )}

          {next ? (
            <a
              href={`#bab-${next.id}`}
              className="flex min-h-[64px] flex-col justify-center rounded-xl border border-hairline bg-bgPage px-4 py-3 transition-colors duration-150 hover:border-hairlineStrong hover:bg-bgCard sm:items-end sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-inkDim">
                Bab berikutnya
                <LucideIcon name="ChevronRight" size={14} />
              </span>
              <span className="mt-1 text-sm font-medium text-ink">
                {next.id}. {next.shortTitle}
              </span>
            </a>
          ) : (
            <a
              href={MECHANICAL_LAB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[64px] flex-col justify-center rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 transition-colors duration-150 hover:border-accent/60 hover:bg-accent/15 sm:items-end sm:text-right"
            >
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-accent">
                Lanjut ke Mechanical-Lab
                <LucideIcon name="ExternalLink" size={13} />
              </span>
              <span className="mt-1 text-sm font-medium text-ink">
                Terapkan yang sudah kamu pelajari
              </span>
            </a>
          )}
        </nav>
      </footer>
    </article>
  );
}
