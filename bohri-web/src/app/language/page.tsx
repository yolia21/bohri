import { LanguageClient } from "@/components/LanguageClient";

export const metadata = {
  title: "Language, Phonology & Grammar — Zaban-i-Bohra (زبانِ بوہرہ)",
  description:
    "Explore the Randeri Alveolar Shift, tailored Perso-Arabic orthography (no ڑ), 100% Gujarati verb spine, all 12 calibration sentences, and Bazaar vs. Adabi registers.",
};

export default function LanguagePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
          Reference Grammar &amp; Phonology
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
          Language Characteristics
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)]">
          Inspect Zaban-i-Bohra&apos;s sound laws, Perso-Arabic script rules,
          split-ergative grammar, and all 12 calibrated Randeri substrate
          sentences.
        </p>
      </div>

      <LanguageClient />
    </div>
  );
}
