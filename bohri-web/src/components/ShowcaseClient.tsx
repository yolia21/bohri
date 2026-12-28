"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, Languages } from "lucide-react";
import showcaseJson from "@/data/showcase.json";
import type { ShowcaseData } from "@/types/language";

const showcase = showcaseJson as ShowcaseData;

export function ShowcaseClient() {
  const [showRoman, setShowRoman] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [scriptFont, setScriptFont] = useState<"naskh" | "nastaliq">("nastaliq");

  const fontClass = scriptFont === "nastaliq" ? "font-nastaliq" : "font-naskh";

  return (
    <div className="space-y-12">
      {/* Reading Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRoman((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              showRoman
                ? "border-[var(--accent-teal)] bg-[#0F4C5C]/10 text-[var(--accent-teal)]"
                : "border-[var(--border-subtle)] text-[var(--ink-muted)]"
            }`}
          >
            {showRoman ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            Romanization
          </button>
          <button
            type="button"
            onClick={() => setShowEnglish((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              showEnglish
                ? "border-[var(--accent-teal)] bg-[#0F4C5C]/10 text-[var(--accent-teal)]"
                : "border-[var(--border-subtle)] text-[var(--ink-muted)]"
            }`}
          >
            {showEnglish ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            English Translation
          </button>
        </div>

        <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setScriptFont("nastaliq")}
            className={`rounded-md px-3 py-1 font-semibold ${
              scriptFont === "nastaliq"
                ? "bg-[#0F4C5C] text-white"
                : "text-[var(--ink-muted)]"
            }`}
          >
            Nastaliq (Literary)
          </button>
          <button
            type="button"
            onClick={() => setScriptFont("naskh")}
            className={`rounded-md px-3 py-1 font-semibold ${
              scriptFont === "naskh"
                ? "bg-[#0F4C5C] text-white"
                : "text-[var(--ink-muted)]"
            }`}
          >
            Naskh (Crisp)
          </button>
        </div>
      </div>

      {/* SECTION 7.1: BAZAAR DIALOGUE */}
      <section className="space-y-4">
        <div>
          <span className="rounded-full bg-[#0F4C5C]/10 px-3 py-1 text-xs font-semibold text-[var(--accent-teal)]">
            Bazaar / Rozmarra Register
          </span>
          <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--ink-primary)]">
            {showcase.dialogue.title}
          </h2>
          <p className="mt-1 text-sm italic text-[var(--ink-muted)]">
            {showcase.dialogue.setting}
          </p>
        </div>

        <div className="space-y-3.5">
          {showcase.dialogue.turns.map((turn) => {
            const isYusuf = turn.speaker === "Yusuf";
            return (
              <div
                key={turn.id}
                className={`rounded-2xl border p-5 shadow-sm ${
                  isYusuf
                    ? "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
                    : "border-[#C88A2E]/30 bg-[#C88A2E]/5"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isYusuf
                        ? "bg-[#0F4C5C]/12 text-[var(--accent-teal)]"
                        : "bg-[#C88A2E]/20 text-[var(--accent-brass)]"
                    }`}
                  >
                    {turn.speaker}
                  </span>
                  <Link
                    href={`/translate?text=${encodeURIComponent(turn.script)}&dir=bohri-to-en&reg=Bazaar`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-teal)] hover:underline"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    Break Down Line
                  </Link>
                </div>

                <p
                  className={`${fontClass} mt-3 text-xl text-[var(--ink-primary)] sm:text-2xl`}
                  dir="rtl"
                >
                  {turn.script}
                </p>

                {showRoman && (
                  <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                    {turn.romanization}
                  </p>
                )}

                {showEnglish && (
                  <p className="mt-1 text-sm italic text-[var(--ink-muted)]">
                    “{turn.english}”
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {showcase.dialogue.linguisticNotes && (
          <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-4 text-xs leading-relaxed text-[var(--ink-muted)]">
            <strong className="text-[var(--ink-primary)]">Linguistic Notes:</strong>{" "}
            {showcase.dialogue.linguisticNotes}
          </p>
        )}
      </section>

      {/* SECTION 7.2: ADABI PROSE & RUBA'I */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Formal Prose */}
        <article className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm lg:col-span-7 sm:p-8">
          <span className="rounded-full bg-[#C88A2E]/15 px-3 py-1 text-xs font-semibold text-[var(--accent-brass)]">
            Adabi / Majlisi Prose
          </span>
          <h2 className="font-display mt-3 text-2xl font-semibold text-[var(--ink-primary)]">
            On Rander &amp; the Living Lamp of Civilization
          </h2>

          <p
            className={`${fontClass} mt-6 text-xl text-[var(--ink-primary)] sm:text-2xl`}
            dir="rtl"
          >
            {showcase.adabiProse.script}
          </p>

          {showRoman && (
            <p className="mt-5 text-sm font-medium leading-relaxed text-[var(--ink-primary)]">
              {showcase.adabiProse.romanization}
            </p>
          )}

          {showEnglish && (
            <p className="mt-3 text-sm italic leading-relaxed text-[var(--ink-muted)]">
              “{showcase.adabiProse.english}”
            </p>
          )}
        </article>

        {/* Ruba'i Quatrain */}
        <article className="rounded-3xl border border-[#0F4C5C]/25 bg-gradient-to-b from-[#0F4C5C] to-[#0E1A1F] p-6 text-[#FBF8F3] shadow-md lg:col-span-5 sm:p-8">
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-[#F5D7A1]">
            {showcase.rubai.title}
          </span>

          <div className="mt-6 space-y-5">
            {showcase.rubai.lines.map((line, i) => (
              <div
                key={i}
                className="border-b border-white/10 pb-4 last:border-b-0 last:pb-0"
              >
                <p
                  className={`${fontClass} text-xl text-[#F5D7A1] sm:text-2xl`}
                  dir="rtl"
                >
                  {line.script}
                </p>
                {showRoman && (
                  <p className="mt-1.5 text-xs font-medium text-[#D9E5E8]">
                    {line.romanization}
                  </p>
                )}
                {showEnglish && (
                  <p className="mt-0.5 text-xs italic text-[#A9BAC0]">
                    {line.english}
                  </p>
                )}
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
