"use client";

import lexiconJson from "@/data/lexicon.json";
import {
  CORE_ETYMOLOGY_ORDER,
  SEPARATE_ETYMOLOGY_ORDER,
  getEtymologyStyle,
} from "@/lib/etymology";
import type { LexiconData } from "@/types/language";

const lexicon = lexiconJson as LexiconData;

export function EtymologyChart() {
  const total = lexicon.stats.total;
  const maxCount = Math.max(
    ...Object.values(lexicon.stats.byEtymology),
    1
  );

  function renderBar(tag: string) {
    const count = lexicon.stats.byEtymology[tag] || 0;
    const pct = ((count / total) * 100).toFixed(1);
    const widthPct = Math.max((count / maxCount) * 100, 3);
    const style = getEtymologyStyle(tag);

    return (
      <div key={tag} className="space-y-1">
        <div className="flex items-baseline justify-between text-xs">
          <span className="font-medium text-[var(--ink-primary)]">{tag}</span>
          <span className="tabular-nums font-mono text-[var(--ink-muted)]">
            {count} ({pct}%)
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${widthPct}%`, backgroundColor: style.hex }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            Live Lexicon Etymology Breakdown
          </h2>
          <p className="text-xs text-[var(--ink-muted)]">
            Computed dynamically from all {total} verified entries in{" "}
            <code>lexicon.json</code>.
          </p>
        </div>
        <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--accent-teal)]">
          Heavy Yemeni + Farsi &gt; Levantine &gt; Iraqi/Basra &gt; Portuguese
        </span>
      </div>

      <div className="mt-5 grid gap-8 md:grid-cols-2">
        <div className="space-y-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Core Historical Strata & Substrate
          </p>
          {CORE_ETYMOLOGY_ORDER.map(renderBar)}
        </div>

        <div className="space-y-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Reported Separately (Pan-Arabic & Contemporary)
          </p>
          {SEPARATE_ETYMOLOGY_ORDER.map(renderBar)}

          <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 text-xs leading-relaxed text-[var(--ink-muted)]">
            <strong className="text-[var(--ink-primary)]">
              Why separate Classical/Shared Ar?
            </strong>{" "}
            Generic pan-Islamic and literary Arabic vocabulary (
            <em>kitāb, qalam, safar, fikr, barakat, waqt</em>) cannot be
            honestly attributed to a single regional dialect; reporting it
            separately keeps regional proportions historically rigorous.
          </div>
        </div>
      </div>
    </div>
  );
}
