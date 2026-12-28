import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-display text-base font-semibold text-[var(--ink-primary)]">
              Zaban-i-Bohra
            </span>
            <span
              className="font-naskh text-sm text-[var(--accent-brass)]"
              dir="rtl"
            >
              زبانِ بوہرہ
            </span>
          </div>
          <p className="mt-1 max-w-md text-xs text-[var(--ink-muted)]">
            A naturalistic Indian Ocean contact language rooted in Rander,
            Gujarat—bridging colloquial Surti-Randeri Gujarati with medieval
            Kufa, Sultanate Persia, Mocha coffee trade, and Ottoman corridors.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[var(--ink-muted)]">
          <Link href="/translate" className="hover:text-[var(--accent-teal)]">
            Translator
          </Link>
          <Link href="/history" className="hover:text-[var(--accent-teal)]">
            History
          </Link>
          <Link href="/language" className="hover:text-[var(--accent-teal)]">
            Grammar & Script
          </Link>
          <Link href="/dictionary" className="hover:text-[var(--accent-teal)]">
            Dictionary
          </Link>
          <Link href="/showcase" className="hover:text-[var(--accent-teal)]">
            Showcase
          </Link>
        </div>
      </div>
    </footer>
  );
}
