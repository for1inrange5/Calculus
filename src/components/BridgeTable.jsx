import { BRIDGE_ROWS, MECHANICAL_LAB_URL } from '../data/bridge.js';
import Tex from './Tex.jsx';
import LucideIcon from './LucideIcon.jsx';

/**
 * Tabel + kartu responsif yang menghubungkan rumus Mechanical-Lab ke ide kalkulus.
 */
export default function BridgeTable() {
  return (
    <section
      className="my-6 overflow-hidden rounded-xl border border-hairline bg-bgCard"
      aria-label="Tabel jembatan ke Mechanical-Lab"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3">
        <h3 className="text-sm font-semibold text-ink">Peta rumus Mechanical-Lab ke kalkulus</h3>
        <a
          href={MECHANICAL_LAB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-accent transition-colors duration-150 hover:bg-accent/10"
        >
          Buka Mechanical-Lab
          <LucideIcon name="ExternalLink" size={13} />
        </a>
      </div>

      {/* Tabel untuk layar >= md */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[660px] border-collapse text-left align-top text-sm">
          <thead>
            <tr className="text-[12px] text-inkDim">
              <th scope="col" className="w-[22%] px-4 py-2.5 font-medium">
                Skenario
              </th>
              <th scope="col" className="w-[33%] px-4 py-2.5 font-medium">
                Rumus di Mechanical-Lab
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Jembatan kalkulus
              </th>
            </tr>
          </thead>
          <tbody>
            {BRIDGE_ROWS.map((row) => (
              <tr key={row.no} className="border-t border-hairline align-top">
                <td className="px-4 py-4">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairlineStrong bg-bgRaised font-mono text-[11px] tabular-nums text-accent">
                      {row.no}
                    </span>
                    <div className="min-w-0">
                      <div className="font-medium leading-snug text-ink">{row.scenario}</div>
                      <div className="mt-1 text-[11.5px] text-inkDim">{row.kind}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="space-y-2 text-ink">
                    {row.formulas.map((formula) => (
                      <div key={formula} className="min-w-0 overflow-x-auto">
                        <Tex tex={formula} />
                      </div>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <p className="leading-6 text-inkSoft">{row.calculus}</p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-inkDim">{row.meaning}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Kartu bertumpuk untuk layar < md */}
      <div className="space-y-3 p-4 md:hidden">
        {BRIDGE_ROWS.map((row) => (
          <article key={row.no} className="rounded-lg border border-hairline bg-bgStage p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-hairlineStrong bg-bgRaised font-mono text-[11px] tabular-nums text-accent">
                {row.no}
              </span>
              <div className="min-w-0">
                <h4 className="text-sm font-medium leading-snug text-ink">{row.scenario}</h4>
                <p className="mt-0.5 text-[11.5px] text-inkDim">{row.kind}</p>
              </div>
            </div>
            <div className="mt-3 space-y-2 overflow-x-auto text-ink">
              {row.formulas.map((formula) => (
                <div key={formula} className="min-w-0">
                  <Tex tex={formula} />
                </div>
              ))}
            </div>
            <p className="mt-3 text-[13px] leading-6 text-inkSoft">{row.calculus}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-inkDim">{row.meaning}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
