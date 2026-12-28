"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Keyboard,
  Loader2,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { EtymologyBadge } from "@/components/EtymologyBadge";
import { offlineTranslate } from "@/lib/offlineTranslator";
import { checkBohriInput } from "@/lib/spellChecker";
import type {
  TranslationDirection,
  TranslationRegister,
  TranslationResponse,
  WordBreakdownToken,
} from "@/types/language";

const PERSO_ARABIC_KEYS = [
  "آ", "ٹ", "ڈ", "چ", "پ", "گ", "خ", "غ", "ق", "ح", "ع", "ش", "ں", "ے", "َ", "ِ", "۔", "؟"
];
const LATIN_DIACRITIC_KEYS = ["ā", "ī", "ū", "ã", "õ", "ũ", "š", "ġ", "ḥ", "ṭ", "ḍ", "ṣ", "ē", "ʿ"];

interface PresetChip {
  label: string;
  direction: TranslationDirection;
  register: TranslationRegister;
  text: string;
  isTypoDemo?: boolean;
}

const PRESETS: PresetChip[] = [
  {
    label: "Bad Mood (Baseline #3)",
    direction: "en-to-bohri",
    register: "Bazaar",
    text: "She woke up in a very bad mood",
  },
  {
    label: "New Clothes (Baseline #12)",
    direction: "en-to-bohri",
    register: "Bazaar",
    text: "When I wore new clothes they began to laugh at me",
  },
  {
    label: "Rander Coffee (Bazaar)",
    direction: "bohri-to-en",
    register: "Bazaar",
    text: "یلا، قہوہ پی نے حکی کرشو!",
  },
  {
    label: "Adabi Phrase",
    direction: "en-to-bohri",
    register: "Adabi",
    text: "They left home at seven o'clock",
  },
  {
    label: "Try Typo Check",
    direction: "bohri-to-en",
    register: "Bazaar",
    text: "وعليكم السلام! مے نوا کپڑا نے شنظہ لیدھو، کدی نہی بولو، تارا دل صاف چھے۔",
    isTypoDemo: true,
  },
];

export function TranslatorClient() {
  const searchParams = useSearchParams();
  const initialText = searchParams.get("text") || PRESETS[0].text;
  const initialDir =
    searchParams.get("dir") === "bohri-to-en" ? "bohri-to-en" : "en-to-bohri";
  const initialReg =
    searchParams.get("reg") === "Adabi" ? "Adabi" : "Bazaar";

  const [input, setInput] = useState(initialText);
  const [direction, setDirection] = useState<TranslationDirection>(initialDir);
  const [register, setRegister] = useState<TranslationRegister>(initialReg);
  const [result, setResult] = useState<TranslationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [readingOrder, setReadingOrder] = useState<"LTR" | "RTL">("LTR");
  const [compactCards, setCompactCards] = useState(false);
  const [selectedToken, setSelectedToken] = useState<WordBreakdownToken | null>(null);
  const [showGrammarNote, setShowGrammarNote] = useState(true);
  const [showIssueDetails, setShowIssueDetails] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Instant client-side spell/rule check whenever in Bohri -> English mode
  const liveSpellCheck = useMemo(() => {
    if (direction !== "bohri-to-en") return null;
    const res = checkBohriInput(input);
    return res.hasIssues ? res : null;
  }, [input, direction]);

  const runTranslate = useCallback(
    async (
      textToTranslate: string,
      dir: TranslationDirection,
      reg: TranslationRegister
    ) => {
      const clean = textToTranslate.trim();
      if (!clean) {
        setResult(null);
        return;
      }

      setLoading(true);
      setSelectedToken(null);

      let fallbackReason: string | undefined;
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean, direction: dir, register: reg }),
        });

        if (res.ok) {
          const data: TranslationResponse = await res.json();
          setResult(data);
          setLoading(false);
          return;
        }
        try {
          const errBody = await res.json();
          if (typeof errBody?.fallback_reason === "string") {
            fallbackReason = errBody.fallback_reason;
          } else if (typeof errBody?.error === "string") {
            fallbackReason = errBody.error;
          }
        } catch {
          fallbackReason = `API unavailable (HTTP ${res.status})`;
        }
      } catch {
        fallbackReason = "Network offline";
      }

      const fallback = offlineTranslate(clean, dir, reg, fallbackReason);
      setResult(fallback);
      setLoading(false);
    },
    []
  );

  // Run initial translation on mount or query change
  useEffect(() => {
    runTranslate(initialText, initialDir, initialReg);
  }, [initialText, initialDir, initialReg, runTranslate]);

  function handleSwap() {
    const nextDir: TranslationDirection =
      direction === "en-to-bohri" ? "bohri-to-en" : "en-to-bohri";
    const nextInput =
      nextDir === "bohri-to-en"
        ? result?.translation_script && result.translation_script !== "—"
          ? result.translation_script
          : "یلا، قہوہ پی نے حکی کرشو!"
        : result?.translation_english || "She woke up in a very bad mood";
    setDirection(nextDir);
    setInput(nextInput);
    runTranslate(nextInput, nextDir, register);
  }

  function handlePreset(preset: PresetChip) {
    setDirection(preset.direction);
    setRegister(preset.register);
    setInput(preset.text);
    runTranslate(preset.text, preset.direction, preset.register);
  }

  function handleApplyCorrection() {
    if (!liveSpellCheck) return;
    const fixed = liveSpellCheck.correctedText;
    setInput(fixed);
    runTranslate(fixed, direction, register);
  }

  function insertChar(ch: string) {
    const el = textareaRef.current;
    if (!el) {
      setInput((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? input.length;
    const end = el.selectionEnd ?? input.length;
    const next = input.slice(0, start) + ch + input.slice(end);
    setInput(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  function buildInterlinearMarkdown(): string {
    if (!result) return "";
    const rows = result.word_breakdown
      .map(
        (t) =>
          `| ${t.surface_script} | **${t.romanization}** | \`${t.ipa}\` | ${t.gloss} | \`${t.grammar_role}\` | \`${t.etymology}\` |`
      )
      .join("\n");
    return `**Script:** ${result.translation_script}\n**Romanization:** ${result.translation_roman}\n\n| Script | Roman | IPA | Gloss | Role | Etymology |\n| :---: | :--- | :--- | :--- | :--- | :--- |\n${rows}`;
  }

  const orderedTokens = useMemo(() => {
    if (!result) return [];
    return readingOrder === "RTL"
      ? [...result.word_breakdown].reverse()
      : result.word_breakdown;
  }, [result, readingOrder]);

  const inputIsArabic = /[\u0600-\u06FF]/.test(input);

  return (
    <div className="space-y-6">
      {/* Preset Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
          Presets:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => handlePreset(p)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
              p.isTypoDemo
                ? "border-[#A64B2A]/40 bg-[#A64B2A]/10 text-[#A64B2A] dark:text-[#F09A7B] hover:bg-[#A64B2A]/20"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--accent-teal)]"
            }`}
          >
            {p.isTypoDemo && <Wand2 className="h-3 w-3" />}
            {p.label}
          </button>
        ))}
      </div>

      {/* Main Translator Surface */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm">
        {/* Top Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--ink-primary)] border border-[var(--border-subtle)]">
              {direction === "en-to-bohri" ? "English" : "Zaban-i-Bohra (Script or Roman)"}
            </span>
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap translation direction"
              className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--accent-teal)] transition-transform hover:rotate-180"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
            <span className="rounded-lg bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--accent-teal)] border border-[var(--border-subtle)]">
              {direction === "en-to-bohri" ? "Zaban-i-Bohra" : "English"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Register Toggle */}
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs">
              {(["Bazaar", "Adabi"] as const).map((reg) => (
                <button
                  key={reg}
                  type="button"
                  onClick={() => {
                    setRegister(reg);
                    if (input.trim()) runTranslate(input, direction, reg);
                  }}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    register === reg
                      ? "bg-[#0F4C5C] text-white"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  {reg === "Bazaar" ? "Bazaar / Rozmarra" : "Adabi / Majlisi"}
                </button>
              ))}
            </div>

            {loading ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-muted)]">
                <Loader2 className="h-3 w-3 shrink-0 animate-spin" />
                <span>Translating…</span>
              </span>
            ) : (
              result && (
                <span
                  title={
                    result.engine === "ai-grounded"
                      ? result.model_used
                        ? `Model: ${result.model_used}`
                        : "AI Grounded Mode"
                      : result.fallback_reason || undefined
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    result.engine === "ai-grounded"
                      ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                      : "bg-amber-500/15 text-amber-900 dark:text-amber-300"
                  }`}
                >
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>
                    {result.engine === "ai-grounded" ? (
                      <>
                        AI Grounded Mode
                        {result.model_used && (
                          <span className="ml-1 font-normal opacity-75">
                            · {result.model_used.replace(/^gemini-/, "")}
                          </span>
                        )}
                      </>
                    ) : result.fallback_reason ? (
                      `Offline Mode · ${result.fallback_reason}`
                    ) : (
                      "Offline Dictionary Mode"
                    )}
                  </span>
                </span>
              )
            )}
          </div>
        </div>

        {/* Two-Pane Input / Output */}
        <div className="grid divide-y divide-[var(--border-subtle)] md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* Input Pane */}
          <div className="flex flex-col p-4 sm:p-5">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 400))}
              rows={4}
              dir={direction === "bohri-to-en" && inputIsArabic ? "rtl" : "ltr"}
              placeholder={
                direction === "en-to-bohri"
                  ? "Type an English sentence (e.g., She woke up in a very bad mood)…"
                  : "Type Zaban-i-Bohra in Perso-Arabic script or Romanization…"
              }
              className={`w-full resize-none bg-transparent text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none ${
                direction === "bohri-to-en" && inputIsArabic
                  ? "font-naskh text-2xl"
                  : ""
              }`}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]/60">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowKeyboard((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    showKeyboard
                      ? "border-[var(--accent-teal)] bg-[#0F4C5C]/10 text-[var(--accent-teal)]"
                      : "border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  Script Keyboard
                </button>
                <span className="tabular-nums text-[11px] text-[var(--ink-muted)]">
                  {input.length}/400
                </span>
              </div>

              <button
                type="button"
                disabled={loading || !input.trim()}
                onClick={() => runTranslate(input, direction, register)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F4C5C] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#146175] disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Translating…
                  </>
                ) : (
                  "Translate"
                )}
              </button>
            </div>

            {/* Collapsible Script & Diacritic Keyboard Helper */}
            {showKeyboard && (
              <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-3 space-y-2">
                <div className="flex flex-wrap gap-1" dir="rtl">
                  {PERSO_ARABIC_KEYS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => insertChar(ch)}
                      className="font-naskh min-w-[2rem] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-base hover:border-[var(--accent-teal)]"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1">
                  {LATIN_DIACRITIC_KEYS.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => insertChar(ch)}
                      className="min-w-[1.75rem] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium hover:border-[var(--accent-teal)]"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Google Translate-Style "Did You Mean?" Banner */}
            {liveSpellCheck && (
              <div className="mt-3 rounded-xl border border-[#A64B2A]/35 bg-[#A64B2A]/8 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#A64B2A]" />
                    <div className="text-xs">
                      <span className="font-semibold text-[#A64B2A] dark:text-[#F09A7B]">
                        Did you mean:{" "}
                      </span>
                      <button
                        type="button"
                        onClick={handleApplyCorrection}
                        className={`font-semibold underline decoration-dotted underline-offset-4 text-[var(--ink-primary)] hover:text-[var(--accent-teal)] ${
                          /[\u0600-\u06FF]/.test(liveSpellCheck.correctedText)
                            ? "font-naskh text-base"
                            : ""
                        }`}
                        dir={
                          /[\u0600-\u06FF]/.test(liveSpellCheck.correctedText)
                            ? "rtl"
                            : "ltr"
                        }
                      >
                        {liveSpellCheck.correctedText}
                      </button>
                      <span className="ml-1 text-[var(--ink-muted)]">
                        (click to apply)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowIssueDetails((v) => !v)}
                    className="text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    {showIssueDetails ? "Hide" : "Details"} ({liveSpellCheck.issues.length})
                  </button>
                </div>

                {showIssueDetails && (
                  <div className="mt-2.5 space-y-1.5">
                    {liveSpellCheck.issues.map((iss, idx) => (
                      <div
                        key={`${iss.code}-${idx}`}
                        className="flex flex-wrap items-baseline gap-2 rounded-lg bg-[var(--bg-surface)]/80 px-2.5 py-1.5 text-xs"
                      >
                        <span className="rounded-full bg-[#A64B2A]/15 px-2 py-0.5 text-[10px] font-semibold text-[#A64B2A] dark:text-[#F09A7B]">
                          {iss.label}
                        </span>
                        <span className="text-[var(--ink-muted)]">
                          {iss.explanation}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Output Pane */}
          <div className="flex flex-col justify-between bg-[var(--bg-subtle)]/25 p-4 sm:p-5">
            {result ? (
              <div>
                {direction === "bohri-to-en" && result.translation_english ? (
                  <>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                      English Translation
                    </p>
                    <p className="mt-2 text-lg font-medium leading-relaxed text-[var(--ink-primary)]">
                      {result.translation_english}
                    </p>
                    <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <p
                        className="font-naskh text-xl text-[var(--ink-primary)]"
                        dir="rtl"
                      >
                        {result.translation_script}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                        {result.translation_roman}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-teal)]">
                      Zaban-i-Bohra ({result.register_used})
                    </p>
                    <p
                      className="font-naskh mt-2 text-3xl text-[var(--ink-primary)]"
                      dir="rtl"
                    >
                      {result.translation_script}
                    </p>
                    <p className="mt-2 text-base font-medium text-[var(--ink-primary)]">
                      {result.translation_roman}
                    </p>
                    <p className="tabular-nums mt-1 font-mono text-xs text-[var(--ink-muted)]">
                      {result.ipa}
                    </p>
                  </>
                )}
              </div>
            ) : (
              <p className="text-sm text-[var(--ink-muted)]">
                Enter text and click Translate to see the interlinear breakdown.
              </p>
            )}

            {/* Copy Action Bar */}
            {result && result.translation_script !== "—" && (
              <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-[var(--border-subtle)]/60">
                <button
                  type="button"
                  onClick={() => copyText("script", result.translation_script)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {copiedKey === "script" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy Script
                </button>
                <button
                  type="button"
                  onClick={() => copyText("roman", result.translation_roman)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {copiedKey === "roman" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy Roman
                </button>
                <button
                  type="button"
                  onClick={() => copyText("md", buildInterlinearMarkdown())}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {copiedKey === "md" ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  Copy Interlinear MD
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Word-by-Word Interlinear Breakdown */}
      {result && result.word_breakdown.length > 0 && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink-primary)]">
                Word-by-Word Interlinear Breakdown
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                Click any token card to inspect lemma, register, and relay origin notes.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 text-xs">
                {(["LTR", "RTL"] as const).map((ord) => (
                  <button
                    key={ord}
                    type="button"
                    onClick={() => setReadingOrder(ord)}
                    className={`rounded-md px-2 py-0.5 font-medium ${
                      readingOrder === ord
                        ? "bg-[#0F4C5C] text-white"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    {ord}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCompactCards((v) => !v)}
                className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                {compactCards ? "Expanded" : "Compact"}
              </button>
            </div>
          </div>

          <div
            className={`mt-4 flex flex-wrap gap-2.5 ${
              readingOrder === "RTL" ? "justify-end" : "justify-start"
            }`}
          >
            {orderedTokens.map((tok, idx) => {
              const isSelected = selectedToken === tok;
              return (
                <button
                  key={`${tok.romanization}-${idx}`}
                  type="button"
                  onClick={() => setSelectedToken(isSelected ? null : tok)}
                  className={`flex flex-col items-start rounded-xl border text-left transition-all ${
                    compactCards ? "px-3 py-2" : "min-w-[132px] px-3.5 py-3"
                  } ${
                    isSelected
                      ? "border-[var(--accent-teal)] bg-[#0F4C5C]/8 ring-2 ring-[#0F4C5C]/20"
                      : "border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--accent-teal)]/60"
                  }`}
                >
                  <span
                    className={`font-naskh text-[var(--ink-primary)] ${
                      compactCards ? "text-lg" : "text-2xl"
                    }`}
                    dir="rtl"
                  >
                    {tok.surface_script}
                  </span>
                  <span className="mt-0.5 text-xs font-semibold text-[var(--ink-primary)]">
                    {tok.romanization}
                  </span>
                  {!compactCards && (
                    <span className="tabular-nums font-mono text-[11px] text-[var(--ink-muted)]">
                      {tok.ipa}
                    </span>
                  )}
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="text-xs text-[var(--ink-primary)]">
                      {tok.gloss}
                    </span>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--ink-muted)]">
                      {tok.grammar_role}
                    </span>
                  </div>
                  <div className="mt-2">
                    <EtymologyBadge tag={tok.etymology} compact={compactCards} />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Clickable Token Detail Drawer */}
          {selectedToken && (
            <div className="mt-4 rounded-xl border border-[var(--accent-teal)]/30 bg-[#0F4C5C]/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-naskh text-2xl" dir="rtl">
                    {selectedToken.surface_script}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {selectedToken.romanization}
                      </span>
                      <span className="font-mono text-xs text-[var(--ink-muted)]">
                        {selectedToken.ipa}
                      </span>
                      <EtymologyBadge tag={selectedToken.etymology} />
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      Gloss: <strong className="text-[var(--ink-primary)]">{selectedToken.gloss}</strong>
                      {selectedToken.lemma && ` · Lemma: ${selectedToken.lemma}`}
                      {selectedToken.pos && ` · POS: ${selectedToken.pos}`}
                      {selectedToken.register && ` · Register: ${selectedToken.register}`}
                    </p>
                    {selectedToken.origin_note && (
                      <p className="mt-1 text-xs text-[var(--accent-brass)]">
                        Relay / Origin Note: {selectedToken.origin_note}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/dictionary?q=${encodeURIComponent(
                      selectedToken.lemma || selectedToken.romanization
                    )}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--accent-teal)] hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    In Dictionary
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedToken(null)}
                    aria-label="Close token details"
                    className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Grammar Note & Alternate Register Preview */}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4">
              <button
                type="button"
                onClick={() => setShowGrammarNote((v) => !v)}
                className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
              >
                <span>Grammar & Register Note</span>
                {showGrammarNote ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {showGrammarNote && (
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-primary)]">
                  {result.grammar_note}
                </p>
              )}
            </div>

            {result.alt_register && (
              <div className="rounded-xl border border-[#C88A2E]/30 bg-[#C88A2E]/6 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
                  Alternate Register Preview ({result.alt_register.register})
                </p>
                <p
                  className="font-naskh mt-2 text-xl text-[var(--ink-primary)]"
                  dir="rtl"
                >
                  {result.alt_register.script}
                </p>
                <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                  {result.alt_register.roman}
                </p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
