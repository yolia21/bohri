import type { EtymologyTag } from "@/types/language";

export interface EtymologyStyle {
  shortLabel: string;
  era: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  hex: string;
}

export const ETYMOLOGY_STYLES: Record<EtymologyTag | "Unknown", EtymologyStyle> = {
  Guj: {
    shortLabel: "Gujarati Spine",
    era: "Substrate",
    bgClass: "bg-teal-900/10 dark:bg-teal-400/15",
    textClass: "text-teal-900 dark:text-teal-200",
    borderClass: "border-teal-800/25 dark:border-teal-400/30",
    hex: "#0F4C5C",
  },
  "Yemeni Ar 1500s–1720s": {
    shortLabel: "Yemeni Ar",
    era: "1500s–1720s",
    bgClass: "bg-amber-700/12 dark:bg-amber-400/15",
    textClass: "text-amber-900 dark:text-amber-200",
    borderClass: "border-amber-700/30 dark:border-amber-400/30",
    hex: "#C88A2E",
  },
  "Farsi 1400s–1750s": {
    shortLabel: "Farsi",
    era: "1400s–1750s",
    bgClass: "bg-indigo-900/10 dark:bg-indigo-400/15",
    textClass: "text-indigo-900 dark:text-indigo-200",
    borderClass: "border-indigo-800/25 dark:border-indigo-400/30",
    hex: "#433878",
  },
  "Levantine Ar 1500s–1750s": {
    shortLabel: "Levantine Ar",
    era: "1500s–1750s",
    bgClass: "bg-orange-800/12 dark:bg-orange-400/15",
    textClass: "text-orange-900 dark:text-orange-200",
    borderClass: "border-orange-800/30 dark:border-orange-400/30",
    hex: "#A64B2A",
  },
  "Iraqi Ar 1225–1300s": {
    shortLabel: "Iraqi Ar",
    era: "1225–1300s",
    bgClass: "bg-emerald-900/10 dark:bg-emerald-400/15",
    textClass: "text-emerald-900 dark:text-emerald-200",
    borderClass: "border-emerald-800/25 dark:border-emerald-400/30",
    hex: "#2D6A4F",
  },
  "Basra Ar 1600s–1700s": {
    shortLabel: "Basra Ar",
    era: "1600s–1700s",
    bgClass: "bg-cyan-900/10 dark:bg-cyan-400/15",
    textClass: "text-cyan-900 dark:text-cyan-200",
    borderClass: "border-cyan-800/25 dark:border-cyan-400/30",
    hex: "#1B7A8C",
  },
  "Port 1510s–1600s": {
    shortLabel: "Portuguese",
    era: "1510s–1600s",
    bgClass: "bg-rose-900/10 dark:bg-rose-400/15",
    textClass: "text-rose-900 dark:text-rose-200",
    borderClass: "border-rose-800/25 dark:border-rose-400/30",
    hex: "#9B2C3B",
  },
  "Classical/Shared Ar": {
    shortLabel: "Shared Ar",
    era: "Classical",
    bgClass: "bg-stone-700/10 dark:bg-stone-400/15",
    textClass: "text-stone-800 dark:text-stone-200",
    borderClass: "border-stone-600/25 dark:border-stone-400/30",
    hex: "#5C5852",
  },
  "Modern Loan": {
    shortLabel: "Modern Loan",
    era: "19th–20th c.",
    bgClass: "bg-slate-600/10 dark:bg-slate-400/15",
    textClass: "text-slate-700 dark:text-slate-300",
    borderClass: "border-slate-500/25 dark:border-slate-400/30",
    hex: "#64748B",
  },
  Unknown: {
    shortLabel: "Other",
    era: "—",
    bgClass: "bg-neutral-500/10",
    textClass: "text-neutral-700 dark:text-neutral-300",
    borderClass: "border-neutral-500/20",
    hex: "#737373",
  },
};

export function getEtymologyStyle(tag: string): EtymologyStyle {
  if (tag in ETYMOLOGY_STYLES) {
    return ETYMOLOGY_STYLES[tag as EtymologyTag];
  }
  return ETYMOLOGY_STYLES.Unknown;
}

export const CORE_ETYMOLOGY_ORDER: EtymologyTag[] = [
  "Farsi 1400s–1750s",
  "Guj",
  "Yemeni Ar 1500s–1720s",
  "Levantine Ar 1500s–1750s",
  "Iraqi Ar 1225–1300s",
  "Basra Ar 1600s–1700s",
  "Port 1510s–1600s",
];

export const SEPARATE_ETYMOLOGY_ORDER: EtymologyTag[] = [
  "Classical/Shared Ar",
  "Modern Loan",
];
