import { ShowcaseClient } from "@/components/ShowcaseClient";

export const metadata = {
  title: "Dialogue & Literature — Zaban-i-Bohra (زبانِ بوہرہ)",
  description:
    "Read a c. 1700–1720 Rander spice-shop dialogue in Bazaar speech alongside formal Adabi prose and a Rubā'ī quatrain in Nastaliq or Naskh.",
};

export default function ShowcasePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
          Living Language Reader
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
          Dialogue &amp; Literature
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-muted)]">
          Experience Zaban-i-Bohra across both diglossic poles—toggle between
          Nastaliq and Naskh, hide translations to practice reading, or send any
          line directly to the interlinear translator.
        </p>
      </div>

      <ShowcaseClient />
    </div>
  );
}
