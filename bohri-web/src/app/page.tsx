import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Languages,
  MessageSquareQuote,
  Sparkles,
} from "lucide-react";
import lexiconJson from "@/data/lexicon.json";
import { MiniTranslatorPreview } from "@/components/MiniTranslatorPreview";
import type { LexiconData } from "@/types/language";

const lexicon = lexiconJson as LexiconData;

export default function HomePage() {
  const strataCount = Object.keys(lexicon.stats.byEtymology).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#0F4C5C] via-[#133C48] to-[#0E1A1F] px-6 py-12 text-[#FBF8F3] shadow-lg sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#C88A2E]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#A64B2A]/20 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#F5D7A1]">
            <Compass className="h-3.5 w-3.5" />
            Rander, Gujarat · Indian Ocean Port Heritage
          </div>

          <p
            className="font-nastaliq mt-6 text-4xl text-[#F5D7A1] sm:text-6xl"
            dir="rtl"
          >
            زبانِ بوہرہ
          </p>

          <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Zaban-i-Bohra
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D9E5E8] sm:text-lg">
            The Gujarati spine of Rander dressed in Mocha coffee, Sultanate
            Persian, and Indian Ocean trade—a naturalistic contact language
            tracing seven centuries from 1225 CE Kufan merchants to the Sunni
            Bohra community of Gujarat.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/translate"
              className="inline-flex items-center gap-2 rounded-full bg-[#C88A2E] px-6 py-3 text-sm font-semibold text-[#1B2428] shadow-md transition-all hover:bg-[#D99B3E]"
            >
              <Languages className="h-4 w-4" />
              Try Two-Way Translator
            </Link>
            <Link
              href="/history"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-white/20"
            >
              Explore Trade History
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Live Stats Strip */}
      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Verified Lexicon
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-semibold text-[var(--accent-teal)]">
            {lexicon.stats.total}
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Tagged & IPA-transcribed
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Etymology Strata
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-semibold text-[var(--accent-brass)]">
            {strataCount}
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Era-calibrated layers
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Diglossic Registers
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-semibold text-[var(--accent-terracotta)]">
            2
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Bazaar & Adabi / Majlisi
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            Historical Window
          </p>
          <p className="font-display tabular-nums mt-1 text-2xl font-semibold text-[var(--ink-primary)]">
            1225–1750s
          </p>
          <p className="text-[11px] text-[var(--ink-muted)]">
            Kufa to Mughal Surat
          </p>
        </div>
      </section>

      {/* Interactive Mini Translator Preview */}
      <section className="mt-10">
        <MiniTranslatorPreview />
      </section>

      {/* Feature Preview Cards */}
      <section className="mt-12 grid gap-5 md:grid-cols-3">
        <Link
          href="/language"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-teal)]/50 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C5C]/10 text-[var(--accent-teal)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-4 text-lg font-semibold text-[var(--ink-primary)]">
            The Randeri Alveolar Shift
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            Zero retroflex flaps or curled laterals: Gujarati{" "}
            <code className="rounded bg-[var(--bg-subtle)] px-1">ળ/ણ/ڑ</code>{" "}
            soften cleanly to{" "}
            <code className="rounded bg-[var(--bg-subtle)] px-1">l/n/r</code>{" "}
            (<span className="font-naskh">کپرا</span> <em>kaprā</em>,{" "}
            <span className="font-naskh">پانی</span> <em>pāni</em>).
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-teal)] group-hover:underline">
            Explore Phonology & Script <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/dictionary"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-brass)]/50 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C88A2E]/15 text-[var(--accent-brass)]">
            <BookOpen className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-4 text-lg font-semibold text-[var(--ink-primary)]">
            100% Gujarati Verb Spine
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            Every simple verb stem is colloquial Randeri Gujarati (
            <em>uto/uti, lai līdhu, non-ergative lāvu</em>), paired with
            Persian and Arabic nouns in Urdu-style conjunct verbs.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-brass)] group-hover:underline">
            Browse {lexicon.stats.total}-Word Dictionary <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/showcase"
          className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-terracotta)]/50 hover:shadow-md"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A64B2A]/15 text-[var(--accent-terracotta)]">
            <MessageSquareQuote className="h-5 w-5" />
          </div>
          <h2 className="font-display mt-4 text-lg font-semibold text-[var(--ink-primary)]">
            c. 1700 Rander Spice Shop
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
            Read Yusuf and Salim trading Mocha coffee, Socotri aloe, and Basra
            dates in Bazaar speech—then switch to Nastaliq for Adabi prose and
            a <em>Rubā&apos;ī</em> quatrain.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-terracotta)] group-hover:underline">
            Read Dialogue & Literature <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </section>
    </div>
  );
}
