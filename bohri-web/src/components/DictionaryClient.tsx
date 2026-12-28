"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Languages, Search, X } from "lucide-react";
import lexiconJson from "@/data/lexicon.json";
import { EtymologyBadge } from "@/components/EtymologyBadge";
import { stripDiacritics } from "@/lib/spellChecker";
import type { LexiconData, LexiconEntry } from "@/types/language";

const lexicon = lexiconJson as LexiconData;

export function DictionaryClient() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState("All");
  const [etymology, setEtymology] = useState("All");
  const [register, setRegister] = useState("All");
  const [pos, setPos] = useState("All");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const categories = useMemo(
    () => ["All", ...Object.keys(lexicon.stats.byCategory)],
    []
  );
  const etymologies = useMemo(
    () => ["All", ...lexicon.allowed_etymology_tags],
    []
  );
  const posList = useMemo(
    () => ["All", ...Object.keys(lexicon.stats.byPos).sort()],
    []
  );

  const filtered = useMemo(() => {
    const q = stripDiacritics(query.trim().toLowerCase());
    return lexicon.entries.filter((e: LexiconEntry) => {
      if (category !== "All" && e.category !== category) return false;
      if (etymology !== "All" && e.etymology !== etymology) return false;
      if (register !== "All" && e.register !== register) return false;
      if (pos !== "All" && e.pos !== pos) return false;
      if (!q) return true;
      return (
        stripDiacritics(e.romanization.toLowerCase()).includes(q) ||
        e.meaning.toLowerCase().includes(q) ||
        e.script.includes(query.trim()) ||
        (e.origin_note && e.origin_note.toLowerCase().includes(q))
      );
    });
  }, [query, category, etymology, register, pos]);

  const hasFilters =
    query || category !== "All" || etymology !== "All" || register !== "All" || pos !== "All";

  function clearFilters() {
    setQuery("");
    setCategory("All");
    setEtymology("All");
    setRegister("All");
    setPos("All");
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm sm:p-5 space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English, Romanization, Perso-Arabic script, or relay origin note…"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] py-2.5 pl-10 pr-10 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]/60 focus:border-[var(--accent-teal)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All Categories" : c}
              </option>
            ))}
          </select>

          <select
            value={etymology}
            onChange={(e) => setEtymology(e.target.value)}
            aria-label="Filter by etymology"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            {etymologies.map((t) => (
              <option key={t} value={t}>
                {t === "All" ? "All Etymology Strata" : t}
              </option>
            ))}
          </select>

          <select
            value={register}
            onChange={(e) => setRegister(e.target.value)}
            aria-label="Filter by register"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            {["All", "Bazaar", "Adabi", "Both"].map((r) => (
              <option key={r} value={r}>
                {r === "All" ? "All Registers" : `${r} Register`}
              </option>
            ))}
          </select>

          <select
            value={pos}
            onChange={(e) => setPos(e.target.value)}
            aria-label="Filter by part of speech"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)]"
          >
            {posList.map((p) => (
              <option key={p} value={p}>
                {p === "All" ? "All Parts of Speech" : p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <span className="tabular-nums">
            Showing <strong className="text-[var(--ink-primary)]">{filtered.length}</strong> of{" "}
            {lexicon.stats.total} entries
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-[var(--accent-terracotta)] hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Lexicon Cards Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((entry) => {
          const key = `${entry.romanization}-${entry.script}`;
          const expanded = expandedKey === key;
          return (
            <div
              key={key}
              onClick={() => setExpandedKey(expanded ? null : key)}
              className={`cursor-pointer rounded-2xl border bg-[var(--bg-surface)] p-4 transition-all ${
                expanded
                  ? "border-[var(--accent-teal)] ring-2 ring-[#0F4C5C]/15"
                  : "border-[var(--border-subtle)] hover:border-[var(--accent-teal)]/50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-semibold text-[var(--ink-primary)]">
                      {entry.romanization}
                    </span>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
                      {entry.pos}
                    </span>
                  </div>
                  <p className="tabular-nums font-mono text-xs text-[var(--ink-muted)]">
                    {entry.ipa}
                  </p>
                </div>
                <span
                  className="font-naskh text-2xl text-[var(--ink-primary)]"
                  dir="rtl"
                >
                  {entry.script}
                </span>
              </div>

              <p className="mt-2 text-sm text-[var(--ink-primary)]">
                {entry.meaning}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <EtymologyBadge tag={entry.etymology} />
                <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink-muted)]">
                  {entry.register}
                </span>
                {entry.origin_note && (
                  <span className="rounded-full bg-[#C88A2E]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-brass)]">
                    Relay Note
                  </span>
                )}
              </div>

              {expanded && (
                <div
                  className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-xs space-y-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <p className="text-[var(--ink-muted)]">
                    Category: <strong className="text-[var(--ink-primary)]">{entry.category}</strong>
                  </p>
                  {entry.origin_note && (
                    <p className="rounded-lg bg-[#C88A2E]/8 p-2 text-[var(--ink-primary)]">
                      <strong className="text-[var(--accent-brass)]">Origin / Relay:</strong>{" "}
                      {entry.origin_note}
                    </p>
                  )}
                  <Link
                    href={`/translate?text=${encodeURIComponent(entry.script)}&dir=bohri-to-en&reg=${
                      entry.register === "Adabi" ? "Adabi" : "Bazaar"
                    }`}
                    className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-teal)] hover:underline"
                  >
                    <Languages className="h-3.5 w-3.5" />
                    Try in Translator
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
