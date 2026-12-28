"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { EtymologyBadge } from "@/components/EtymologyBadge";
import { offlineTranslate } from "@/lib/offlineTranslator";

const QUICK_PRESETS = [
  { label: "Bad mood", text: "She woke up in a very bad mood" },
  { label: "New clothes", text: "When I wore new clothes they began to laugh at me" },
  { label: "Mocha coffee", text: "Come on let's drink coffee and chat" },
  { label: "Rander greeting", text: "Peace be upon you my brother what is new" },
];

export function MiniTranslatorPreview() {
  const [selected, setSelected] = useState(QUICK_PRESETS[0].text);
  const result = offlineTranslate(selected, "en-to-bohri", "Bazaar");

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--accent-brass)]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            Live Interlinear Preview
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setSelected(p.text)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                selected === p.text
                  ? "bg-[#0F4C5C] text-white"
                  : "bg-[var(--bg-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-[var(--bg-subtle)]/60 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            English Input
          </p>
          <p className="mt-2 text-base font-medium text-[var(--ink-primary)]">
            “{selected}”
          </p>
        </div>

        <div className="rounded-xl bg-[#0F4C5C]/5 dark:bg-[#0F4C5C]/20 p-4 border border-[#0F4C5C]/15">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-teal)]">
            Zaban-i-Bohra (Bazaar)
          </p>
          <p
            className="font-naskh mt-1 text-2xl text-[var(--ink-primary)]"
            dir="rtl"
          >
            {result.translation_script}
          </p>
          <p className="mt-1 text-sm font-medium text-[var(--ink-muted)]">
            {result.translation_roman}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {result.word_breakdown.slice(0, 7).map((tok, i) => (
          <div
            key={`${tok.romanization}-${i}`}
            className="flex flex-col items-start rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-1.5"
          >
            <span className="font-naskh text-base leading-snug" dir="rtl">
              {tok.surface_script}
            </span>
            <span className="text-[11px] font-medium text-[var(--ink-primary)]">
              {tok.romanization}
            </span>
            <span className="text-[10px] text-[var(--ink-muted)]">
              {tok.gloss}
            </span>
            <div className="mt-1">
              <EtymologyBadge tag={tok.etymology} compact />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex justify-end">
        <Link
          href={`/translate?text=${encodeURIComponent(selected)}&dir=en-to-bohri&reg=Bazaar`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-teal)] hover:underline"
        >
          Open in Full Translator & Spell-Checker
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
