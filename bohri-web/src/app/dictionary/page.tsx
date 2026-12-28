import { Suspense } from "react";
import { DictionaryClient } from "@/components/DictionaryClient";

export const metadata = {
  title: "299-Entry Dictionary — Zaban-i-Bohra (زبانِ بوہرہ)",
  description:
    "Searchable 299-entry Zaban-i-Bohra lexicon with Perso-Arabic script, Romanization, IPA, register tags, era-specific etymologies, and relay origin notes.",
};

export default function DictionaryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
          Verified Lexicon (v2.1)
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
          Zaban-i-Bohra Dictionary
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)]">
          Search across all 299 entries by English gloss, Romanization,
          Perso-Arabic script, or historical relay note. Click any card to view
          full details or launch it in the translator.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
            Loading dictionary…
          </div>
        }
      >
        <DictionaryClient />
      </Suspense>
    </div>
  );
}
