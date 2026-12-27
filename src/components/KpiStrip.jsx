/**
 * Empat kartu KPI ringkas dengan angka tabular-nums.
 * @param {{ items: { key: string, label: import('react').ReactNode, value: string, unit?: string, hint?: import('react').ReactNode, toneClass?: string }[] }} props
 */
export default function KpiStrip({ items }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4" aria-label="Ringkasan nilai saat ini">
      {items.map((item) => (
        <div
          key={item.key}
          data-kpi={item.key}
          className="min-w-0 rounded-xl border border-hairline bg-bgCard px-3.5 py-3 sm:px-4 sm:py-3.5"
        >
          <div className="flex min-h-[20px] items-center text-[12px] font-medium leading-none text-inkSoft">
            {item.label}
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
            <span
              className={`font-mono text-[21px] font-medium leading-none tabular-nums sm:text-[23px] ${
                item.toneClass || 'text-ink'
              }`}
            >
              {item.value}
            </span>
            {item.unit ? <span className="text-[11.5px] text-inkDim">{item.unit}</span> : null}
          </div>
          {item.hint ? (
            <div className="no-scrollbar mt-1.5 min-w-0 max-w-full overflow-x-auto text-[11.5px] leading-snug text-inkDim">
              {item.hint}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
