import { Suspense } from "react";
import { TranslatorClient } from "@/components/TranslatorClient";

export const metadata = {
  title: "Translator & Spell-Checker — Zaban-i-Bohra (زبانِ بوہرہ)",
  description:
    "Two-way English ⇄ Zaban-i-Bohra translator with Google-Translate-style Did You Mean orthography & grammar checking and word-by-word interlinear etymology breakdown.",
};

export default function TranslatePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
          Interactive Linguistic Workbench
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
          Zaban-i-Bohra Translator
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)]">
          Translate between English and Zaban-i-Bohra in Bazaar or Adabi
          register, inspect word-by-word etymology tiles, and test live Randeri
          orthography & grammar checking.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--ink-muted)]">
            Loading translator…
          </div>
        }
      >
        <TranslatorClient />
      </Suspense>
    </div>
  );
}
