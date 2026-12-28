import { IndianOceanMap } from "@/components/IndianOceanMap";
import { EtymologyChart } from "@/components/EtymologyChart";
import { EtymologyBadge } from "@/components/EtymologyBadge";

export const metadata = {
  title: "History & Trade Strata — Zaban-i-Bohra (زبانِ بوہرہ)",
  description:
    "Explore the verified 1225–1750s maritime history of Rander, Gujarat: Kufan Navayats, Gujarat Sultanate Persian, Sunni Bohra emergence, 1530 Portuguese sack, Mocha coffee boom, and Ottoman-Levantine caravans.",
};

const TIMELINE = [
  {
    era: "1225 CE–1300s",
    title: "Medieval Iraqi Arabic Foundation (Navayats / Naitas)",
    tags: ["Iraqi Ar 1225–1300s"],
    body: "Medieval Muslim Rander began in 1225 CE when merchants and scholars from Kufa, Iraq settled on the Tapi estuary, displacing the older Jain mercantile town. Historically called Navayats (Naitas, also associated with Malik Momins)—not originally 'Sunni Bohras'—they spoke Late Abbasid urban qeltu Iraqi Arabic (retaining /q/, conservative commercial weights like dirham, dīnār, fulūs, ṣarrāf, dallāl, miṯqāl, raṭl). After the 1258 CE sack of Baghdad, southern Iraqi gelet features (voiced /g/ for ق) began filtering into the Gulf–Rander sea lane.",
  },
  {
    era: "1407–1750s",
    title: "Gujarat Sultanate Persianization & Rise of the Sunni Bohras",
    tags: ["Farsi 1400s–1750s", "Guj"],
    body: "Under the Gujarat Sultanate (1407–1573) and Mughal Surat (annexed by Akbar in 1573), Persian became the language of court, diplomacy, and adab, while Middle Gujarati remained the commercial lingua franca. Distinct from the older Navayats, the Sunni Bohra (Sunni Vohra) community crystallized across Gujarat during the late 14th–16th centuries (uniting local trading converts and communities shaped by the 15th-century/1538 Patani schism) and eventually came to dominate modern Rander—later reinforced by Burma/Myanmar returnees—inheriting Rander's older port prestige.",
  },
  {
    era: "1510s–1600s",
    title: "Portuguese Coastal Contact & the 1530 Sack of Rander",
    tags: ["Port 1510s–1600s"],
    body: "Chronicler Duarte Barbosa (c. 1516) described Rander as a wealthy port of Moorish merchants with ornate houses and Malacca/Arabia trade. In 1530, António da Silveira raided, sacked, and burned Rander, permanently shifting major shipping across the Tapi to Surat (fort built 1546). Ongoing coastal contact with Daman and Diu left only a very minor dusting of household and architectural terms (kamro, varāndā, chāvi, mez, bālti, almāri).",
  },
  {
    era: "1500s–1720s (Peak: 1600s)",
    title: "Hadhrami Scholars & the Mocha–Surat Coffee Boom",
    tags: ["Yemeni Ar 1500s–1720s"],
    body: "Sustained 16th–17th century migration of Hadhrami scholars and sada—most notably the al-Aydarus lineage in Ahmedabad and Surat—combined with the 1600s–c. 1725 Mocha–Surat coffee and Red Sea boom. Yemeni/Hadhrami Arabic became the heaviest colloquial Arabic superstrate, reinforcing voiced /g/ for ق (gahwa, bunn, gišr, sūg, galb) and supplying kinship terms, Red Sea vessels (jalba, hūrī, sambūg), and everyday particles (gad, mā bīš, ēwah).",
  },
  {
    era: "Late 1500s–mid-1700s",
    title: "Indirect Ottoman-Levantine & Basra Caravan Networks",
    tags: ["Levantine Ar 1500s–1750s", "Basra Ar 1600s–1700s"],
    body: "Rather than a direct 1800s Levantine colony in Rander, Ottoman-era Levantine and Basra vocabulary entered indirectly via the Surat–Basra shipping lane (exemplified by merchant houses such as the Çelebi family), the Basra–Aleppo/Damascus desert caravan route (booming when Safavid–Ottoman wars bypassed Iran), and the Red Sea–Hijaz pilgrimage corridor—bringing gumruk, xawāja, daftar, xān, kīs, xurj, ḥakī, zalame, mabsūṭ, būm, tamar, and dibs.",
  },
];

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-brass)]">
          Historical Sociolinguistics
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--ink-primary)] sm:text-4xl">
          History & Indian Ocean Trade Strata
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-muted)]">
          Zaban-i-Bohra is not a generic Arab-Persian blend; it mirrors the
          exact chronological history of Rander and Surat—from 1225 CE Kufan
          Navayats to the modern Sunni Bohra community.
        </p>
      </div>

      {/* Interactive SVG Monsoon & Caravan Map */}
      <IndianOceanMap />

      {/* Chronology Timeline */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
          Verified Chronology (1225–1750s & Modern Continuity)
        </h2>

        <div className="relative space-y-4 border-l-2 border-[var(--border-subtle)] pl-6">
          {TIMELINE.map((item) => (
            <article
              key={item.era}
              className="relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm"
            >
              <span className="absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[var(--bg-page)] bg-[#0F4C5C]" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="tabular-nums rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-bold text-[var(--accent-teal)]">
                  {item.era}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((t) => (
                    <EtymologyBadge key={t} tag={t} />
                  ))}
                </div>
              </div>
              <h3 className="font-display mt-2.5 text-lg font-semibold text-[var(--ink-primary)]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Live Etymology Chart */}
      <EtymologyChart />
    </div>
  );
}
