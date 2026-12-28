"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Languages } from "lucide-react";
import calibrationJson from "@/data/calibration.json";
import referenceJson from "@/data/reference.json";
import { EtymologyBadge } from "@/components/EtymologyBadge";
import type { CalibrationSentence } from "@/types/language";

const calibration = (calibrationJson as { sentences: CalibrationSentence[] })
  .sentences;

type TabId = "phonology" | "script" | "grammar" | "calibration" | "registers";

const TABS: { id: TabId; label: string }[] = [
  { id: "phonology", label: "Phonology & Alveolar Shift" },
  { id: "script", label: "Script & Orthography" },
  { id: "grammar", label: "Grammar & Verb Spine" },
  { id: "calibration", label: "12 Calibration Sentences" },
  { id: "registers", label: "Bazaar vs. Adabi" },
];

const SHIFT_COMPARISONS = [
  {
    stdGuj: "પાણી",
    stdRoman: "pāṇi",
    stdIpa: "/pɑːɳiː/",
    bohriScript: "پانی",
    bohriRoman: "pāni",
    bohriIpa: "/pɑːniː/",
    meaning: "water",
    rule: "Retroflex nasal ણ (/ɳ/) → alveolar n (/n/)",
  },
  {
    stdGuj: "માળવું / મળવું",
    stdRoman: "maḷvu",
    stdIpa: "/məɭʋũ/",
    bohriScript: "ملوو",
    bohriRoman: "malvu",
    bohriIpa: "/məlʋʊ/",
    meaning: "to meet / get",
    rule: "Retroflex lateral ળ (/ɭ/) → clear alveolar l (/l/)",
  },
  {
    stdGuj: "કપડાં",
    stdRoman: "kapḍā̃",
    stdIpa: "/kəpɽɑ̃ː/",
    bohriScript: "کپرا",
    bohriRoman: "kaprā",
    bohriIpa: "/kəpɾɑː/",
    meaning: "clothes",
    rule: "Retroflex flap ڑ (/ɽ/) → alveolar tap r (/ɾ/)",
  },
  {
    stdGuj: "બહૂ",
    stdRoman: "bahū",
    stdIpa: "/bəɦuː/",
    bohriScript: "بو",
    bohriRoman: "bo",
    bohriIpa: "/boː/",
    meaning: "very, a lot",
    rule: "Medial -h- & murmured vowels flatten cleanly",
  },
];

const REGISTER_EXAMPLES = [
  {
    english: "They left home at seven o'clock.",
    bazaarScript: "اے لوکوں سات واجے گھر تھی نکلا۔",
    bazaarRoman: "E lokon sāt vāje ghar-thi niklā.",
    adabiScript: "اے لوکوں ساعہ سات اے بیت تھی روانہ تھایا۔",
    adabiRoman: "E lokon sā'a sāt e bait-thi rawāna thāyā.",
  },
  {
    english: "Come on, let's drink coffee and chat!",
    bazaarScript: "یلا، قہوہ پی نے حکی کرشو!",
    bazaarRoman: "Yallā, gahwa pi ne ḥakī karšu!",
    adabiScript: "یلا، قہوہ پی نے گفتگو کرشو!",
    adabiRoman: "Yallā, qahwa pi ne guftagū karšu!",
  },
  {
    english: "She wanted to leave home at six o'clock.",
    bazaarScript: "اے چھ واجے گھر تھی نکلوا مانگتی اٹھی۔",
    bazaarRoman: "E chha vāje ghar-thi nikalvā māngti uthi.",
    adabiScript: "اے ساعہ چھ اے بیت تھی نکلوا مانگتی ہتی۔",
    adabiRoman: "E sā'a chha e bait-thi nikalvā māngti hati.",
  },
];

export function LanguageClient() {
  const [tab, setTab] = useState<TabId>("phonology");
  const [showStandard, setShowStandard] = useState(true);
  const [registerFocus, setRegisterFocus] = useState<"Both" | "Bazaar" | "Adabi">("Both");

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              tab === t.id
                ? "bg-[#0F4C5C] text-white shadow-sm"
                : "bg-[var(--bg-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PHONOLOGY */}
      {tab === "phonology" && (
        <div className="space-y-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                  The Randeri Alveolar Shift (De-Retroflexion)
                </h2>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">
                  Standard Gujarati retroflex liquids/nasals/flaps soften into crisp alveolars while Sanskritic <em>tatsama</em> clusters disappear.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowStandard((v) => !v)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-teal)]"
              >
                {showStandard
                  ? "Showing: Standard Gujarati → Bohri"
                  : "Showing: Zaban-i-Bohra Only"}
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {SHIFT_COMPARISONS.map((c) => (
                <div
                  key={c.bohriRoman}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    {showStandard ? (
                      <div className="flex items-center gap-3">
                        <div className="opacity-70">
                          <span className="text-lg font-medium">{c.stdGuj}</span>
                          <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                            {c.stdRoman} {c.stdIpa}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[var(--accent-brass)]" />
                      </div>
                    ) : null}
                    <div>
                      <span className="font-naskh text-2xl text-[var(--accent-teal)]" dir="rtl">
                        {c.bohriScript}
                      </span>
                      <p className="font-mono text-xs font-semibold text-[var(--ink-primary)]">
                        {c.bohriRoman} <span className="text-[var(--ink-muted)]">{c.bohriIpa}</span>
                      </p>
                    </div>
                    <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-muted)]">
                      “{c.meaning}”
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs text-[var(--ink-muted)]">{c.rule}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Loanword Adaptation Table */}
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="border-b border-[var(--border-subtle)] px-5 py-4">
              <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                Era-Specific Loanword Adaptation Rules
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[var(--bg-subtle)]/70 text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Stratum</th>
                    <th className="px-4 py-3 font-semibold">Era</th>
                    <th className="px-4 py-3 font-semibold">Phonological Signature</th>
                    <th className="px-4 py-3 font-semibold">Examples</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {referenceJson.loanAdaptationTable.map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="px-4 py-3 font-semibold text-[var(--ink-primary)]">
                        {row.Stratum?.replace(/\*\*/g, "")}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-4 py-3 text-[var(--ink-muted)]">
                        {row.Era}
                      </td>
                      <td className="px-4 py-3 text-[var(--ink-muted)]">
                        {row["Phonological Signature in Zaban-i-Bohra"]
                          ?.replace(/<br>/g, " ")
                          .replace(/\*\*/g, "")
                          .replace(/\*/g, "")}
                      </td>
                      <td className="px-4 py-3 text-[var(--ink-primary)]">
                        {row.Examples?.replace(/<br>/g, " · ")
                          .replace(/\*\*/g, "")
                          .replace(/\*/g, "")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SCRIPT & ORTHOGRAPHY */}
      {tab === "script" && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-terracotta)]">
                Zero Retroflex Flap
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                The Urdu flap letter is strictly absent: words like{" "}
                <span className="font-naskh text-base text-[var(--ink-primary)]">کپرا</span>{" "}
                (<em>kaprā</em>) and{" "}
                <span className="font-naskh text-base text-[var(--ink-primary)]">تھورو</span>{" "}
                (<em>thoru</em>) always take plain <span className="font-naskh">ر</span>.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-teal)]">
                Izafat &amp; Vowel Distinctions
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                Use <span className="font-naskh text-base text-[var(--ink-primary)]">دریائے تاپی</span>{" "}
                (never double izafat), proximal{" "}
                <span className="font-naskh text-base text-[var(--ink-primary)]">اَے</span> (<em>ai</em>) vs. distal{" "}
                <span className="font-naskh text-base text-[var(--ink-primary)]">اے</span> (<em>e</em>), and{" "}
                <span className="font-naskh text-base text-[var(--ink-primary)]">کہ</span> (<em>ke</em>, &ldquo;that&rdquo;).
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
                Unambiguous Romanization
              </p>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
                Aspirated stops always take <code>h</code> (<code>kh, gh, th, dh, ṭh, ḍh</code>), while fricatives use single letters (<code>x, ġ, š, ḥ</code>)—eliminating all ambiguity.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[var(--bg-subtle)]/70 text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-4 py-3 text-center font-semibold">Script</th>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Roman</th>
                    <th className="px-4 py-3 font-semibold">IPA</th>
                    <th className="px-4 py-3 font-semibold">Usage &amp; Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {referenceJson.alphabetTable.map((row, idx) => (
                    <tr key={idx}>
                      <td className="font-naskh px-4 py-2 text-center text-xl text-[var(--ink-primary)]" dir="rtl">
                        {row.Script}
                      </td>
                      <td className="px-4 py-2 text-[var(--ink-primary)]">
                        {row.Name?.replace(/\*/g, "")}
                      </td>
                      <td className="px-4 py-2 font-mono font-semibold text-[var(--accent-teal)]">
                        {row.Roman?.replace(/`/g, "")}
                      </td>
                      <td className="tabular-nums px-4 py-2 font-mono text-[var(--ink-muted)]">
                        {row.IPA?.replace(/`/g, "")}
                      </td>
                      <td className="px-4 py-2 text-[var(--ink-muted)]">
                        {row["Usage & Notes"]?.replace(/\*\*/g, "").replace(/`/g, "")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: GRAMMAR */}
      {tab === "grammar" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              100% Gujarati Verb Spine &amp; Split-Ergativity
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3 text-sm text-[var(--ink-muted)]">
              <div className="rounded-xl bg-[var(--bg-page)] p-4 border border-[var(--border-subtle)]">
                <p className="font-semibold text-[var(--ink-primary)]">
                  Split-Ergative Past (Gujarati <code>e</code>)
                </p>
                <p className="mt-1.5 text-xs leading-relaxed">
                  Past transitive agents take ergative <code>e</code> (or <code>maĩ/me</code>)—never Hindi-Urdu <code>ne</code>. Verbs agree with unmarked direct objects or default to neuter <code>-u</code> (<em>māru, dīdhu, līdhu</em>).
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-page)] p-4 border border-[var(--border-subtle)]">
                <p className="font-semibold text-[var(--ink-primary)]">
                  Non-Ergative Exception: <code>lāvu</code>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed">
                  Like Urdu <em>lānā</em>, <code>lāvu</code> (&ldquo;to bring&rdquo;) is non-ergative: <em>E loko sambūg mã šū māl lāvā chhe?</em> (no ergative <code>e</code>).
                </p>
              </div>
              <div className="rounded-xl bg-[var(--bg-page)] p-4 border border-[var(--border-subtle)]">
                <p className="font-semibold text-[var(--ink-primary)]">
                  Vector &amp; Conjunct Verbs
                </p>
                <p className="mt-1.5 text-xs leading-relaxed">
                  Native completive vectors (<code>lai līdhu</code>, <code>kari dīdhu</code>) and desiderative/inceptive chains (<code>-vā māngti uthi</code>, <code>-vā lāgā</code>) pair with Perso-Arabic conjunct verbs (<code>ḥakī karvu</code>, <code>rawāna thāvu</code>).
                </p>
              </div>
            </div>
          </div>

          {/* Postpositions & Pronouns Tables */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  Oblique Case Postpositions
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-subtle)]/70 text-[var(--ink-muted)]">
                    <tr>
                      <th className="px-3 py-2.5">Postp.</th>
                      <th className="px-3 py-2.5 text-center">Script</th>
                      <th className="px-3 py-2.5">Function</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {referenceJson.postpositionsTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-mono font-semibold text-[var(--accent-teal)]">
                          {row.Postposition?.replace(/\*\*|`/g, "")}
                        </td>
                        <td className="font-naskh px-3 py-2 text-center text-base" dir="rtl">
                          {row.Script}
                        </td>
                        <td className="px-3 py-2 text-[var(--ink-muted)]">
                          {row.Function}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
                <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                  Pronoun &amp; Demonstrative Paradigm
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-subtle)]/70 text-[var(--ink-muted)]">
                    <tr>
                      <th className="px-3 py-2.5">Person</th>
                      <th className="px-3 py-2.5">Direct</th>
                      <th className="px-3 py-2.5">Ergative</th>
                      <th className="px-3 py-2.5">Dative/Acc.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {referenceJson.pronounsTable.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-semibold text-[var(--ink-primary)]">
                          {row.Person?.replace(/\*\*/g, "")}
                        </td>
                        <td className="px-3 py-2 text-[var(--ink-muted)]">
                          {row.Direct?.replace(/\*/g, "")}
                        </td>
                        <td className="px-3 py-2 text-[var(--ink-muted)]">
                          {row.Ergative?.replace(/\*/g, "")}
                        </td>
                        <td className="px-3 py-2 text-[var(--ink-muted)]">
                          {row["Dative / Acc."]?.replace(/\*/g, "")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 12 CALIBRATION SENTENCES */}
      {tab === "calibration" && (
        <div className="grid gap-4">
          {calibration.map((s) => (
            <article
              key={s.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="tabular-nums rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent-teal)]">
                    Sentence #{s.id}
                  </span>
                  <p className="mt-1.5 text-xs text-[var(--ink-muted)]">
                    Randeri Substrate: <strong className="text-[var(--ink-primary)]">“{s.baseline}”</strong>
                  </p>
                </div>
                <Link
                  href={`/translate?text=${encodeURIComponent(s.script)}&dir=bohri-to-en&reg=Bazaar`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-teal)]/30 bg-[#0F4C5C]/8 px-3 py-1 text-xs font-semibold text-[var(--accent-teal)] hover:bg-[#0F4C5C] hover:text-white transition-colors"
                >
                  <Languages className="h-3.5 w-3.5" />
                  Send to Translator
                </Link>
              </div>

              <div className="mt-3 rounded-xl bg-[var(--bg-page)] p-3.5 border border-[var(--border-subtle)]">
                <p className="font-naskh text-2xl text-[var(--ink-primary)]" dir="rtl">
                  {s.script}
                </p>
                <p className="mt-1 text-sm font-semibold text-[var(--ink-primary)]">
                  {s.romanization}
                </p>
                {s.variantNote && (
                  <p className="mt-0.5 text-xs italic text-[var(--ink-muted)]">
                    {s.variantNote}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {s.glossTokens.map((tok, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2 py-1 text-[11px]"
                  >
                    <strong className="text-[var(--ink-primary)]">{tok.surface}</strong>
                    <span className="text-[var(--ink-muted)]">{tok.gloss}</span>
                    <EtymologyBadge tag={tok.etymology} compact />
                  </span>
                ))}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--ink-muted)]">
                {s.note}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* TAB 5: BAZAAR VS ADABI */}
      {tab === "registers" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              Diglossic Register Switcher
            </h2>
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
              {(["Both", "Bazaar", "Adabi"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setRegisterFocus(mode)}
                  className={`rounded-md px-3 py-1 font-semibold ${
                    registerFocus === mode
                      ? "bg-[#0F4C5C] text-white"
                      : "text-[var(--ink-muted)]"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4">
            {REGISTER_EXAMPLES.map((ex, i) => (
              <div
                key={i}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  “{ex.english}”
                </p>
                <div
                  className={`mt-3 grid gap-4 ${
                    registerFocus === "Both" ? "md:grid-cols-2" : "grid-cols-1"
                  }`}
                >
                  {(registerFocus === "Both" || registerFocus === "Bazaar") && (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
                      <span className="text-[11px] font-bold uppercase text-[var(--accent-teal)]">
                        Bazaar / Rozmarra
                      </span>
                      <p className="font-naskh mt-1 text-2xl" dir="rtl">
                        {ex.bazaarScript}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                        {ex.bazaarRoman}
                      </p>
                    </div>
                  )}
                  {(registerFocus === "Both" || registerFocus === "Adabi") && (
                    <div className="rounded-xl border border-[#C88A2E]/30 bg-[#C88A2E]/6 p-4">
                      <span className="text-[11px] font-bold uppercase text-[var(--accent-brass)]">
                        Adabi / Majlisi
                      </span>
                      <p className="font-naskh mt-1 text-2xl" dir="rtl">
                        {ex.adabiScript}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                        {ex.adabiRoman}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
