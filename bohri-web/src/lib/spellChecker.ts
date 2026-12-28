import lexiconJson from "@/data/lexicon.json";
import type {
  DidYouMeanResult,
  LexiconData,
  SpellIssue,
} from "@/types/language";

const lexicon = lexiconJson as LexiconData;

// Pre-build lookup tables for fast fuzzy checking
const scriptSet = new Set(lexicon.entries.map((e) => e.script));
const romanNormalizedMap = new Map<string, string>();
for (const e of lexicon.entries) {
  romanNormalizedMap.set(stripDiacritics(e.romanization.toLowerCase()), e.romanization);
}

// Common inflected/function words that should never trigger false fuzzy typos
const KNOWN_FUNCTION_WORDS = new Set([
  "u", "oo", "e", "ai", "a", "hu", "hũ", "mai", "maĩ", "main", "me",
  "mane", "tu", "te", "tane", "tame", "tamne", "ame", "amne", "apne",
  "apna", "apnā", "apno", "apni", "apnu", "mara", "mārā", "maro", "māro",
  "mari", "māri", "maru", "māru", "tara", "tārā", "taro", "tāro", "tari",
  "tāri", "eno", "eni", "enu", "ena", "enā", "lokon", "loko", "chhu",
  "chhũ", "chhe", "chhie", "chho", "uto", "uti", "uthi", "uta", "utā",
  "hato", "hati", "hata", "hatā", "gayo", "gai", "gaya", "gayā", "ayo",
  "āyo", "aya", "āyā", "avo", "āvo", "nikla", "niklā", "nikalva", "nikalvā",
  "mangti", "māngti", "rama", "ramā", "rakha", "rākhā", "beso", "bolo",
  "lai", "lidhu", "līdhu", "didhu", "dīdhu", "joyu", "pera", "perā",
  "hasva", "hasvā", "laga", "lāgā", "lago", "lāgo", "swi", "uthi", "uṭhi",
  "ma", "mã", "maan", "par", "upar", "thi", "sathe", "sāthe", "pase",
  "pāse", "no", "ni", "nu", "na", "nā", "ne", "to", "ke", "ya", "yā",
  "sab", "vaje", "vāje", "karva", "karvā", "karo", "karsu", "karšu",
  "lavu", "lāvũ", "lava", "lāvā", "thayo", "thāyo", "thaya", "thayā",
  "hase", "haše", "hose", "hoše", "bhi", "gani", "pi", "thaki", "thāki",
  "nava", "navā", "pura", "pūrā", "bharelo", "wali", "wāli", "habibi",
  "habībi", "assalam", "alaikum", "wa", "bahr", "rander", "surat", "muxa",
  "kufa", "sham", "yaman", "fars", "tapi", "adan", "basra", "halabi",
  "suqutri", "hazramaut", "sunni", "bohra", "sadio", "sadiõ", "roshan",
  "rošan", "vase", "ave", "āve", "ta", "tā", "o", "safa", "safā",
  "او", "اے", "اَے", "میں", "مے", "منے", "تو", "تے", "تنے", "تمے", "امے",
  "لوکوں", "چھوں", "چھے", "اتو", "اتی", "اٹھی", "گیو", "آیو", "آیا", "آوو",
  "نکلا", "نکلوا", "مانگتی", "رما", "راکھا", "بیسو", "بولو", "لئی", "لیدھو",
  "دیدھو", "جویو", "پیرا", "ہسوا", "لاگا", "لاگو", "سوی", "ماں", "پر", "تھی",
  "ساتھے", "نو", "نی", "نا", "تو", "کہ", "یا", "سب", "واجے", "کروا", "کرو",
  "کرشو", "لاووں", "لاوا", "تھایو", "ہشے", "ہوشے", "بھی", "گنی", "پی",
  "تھاکی", "نوا", "پورا", "بھریلو", "والی", "تارو", "تارا", "مارا", "اپنا",
  "اپنی", "حبیبی", "السلام", "علیکم", "وعلیکم", "اچھا", "بصرہ", "سورت",
  "مخا", "حلبی", "سقطری", "حضرموت", "راندیر", "تاپی", "کُوفہ", "یمن",
  "فارس", "شام", "عدن", "سُنی", "بوہرہ", "صدیوں", "نوایت", "عیدروس", "اہلِ",
  "مسکن", "رہو", "سمندرِ", "ہند", "روشن", "وسے", "آوے", "تا", "صفا", "ایں",
  "قافلۂِ", "سادۂِ", "دریائے", "شہرِ", "ادبِ", "بحرِ", "تجارتِ", "زبانِ"
]);

export function stripDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ʿ'’]/g, "");
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

interface ExactRule {
  pattern: RegExp;
  replacement: string;
  code: SpellIssue["code"];
  label: string;
  explanation: string;
}

const SCRIPT_AND_GRAMMAR_RULES: ExactRule[] = [
  // 1. Banned retroflex flap ڑ
  {
    pattern: /کپڑا/g,
    replacement: "کپرا",
    code: "BANNED_RETROFLEX",
    label: "Retroflex ڑ → ر",
    explanation:
      "The Randeri Alveolar Shift eliminates the retroflex flap ڑ; write کپرا (kaprā).",
  },
  {
    pattern: /پڑوسی/g,
    replacement: "پروسی",
    code: "BANNED_RETROFLEX",
    label: "Retroflex ڑ → ر",
    explanation:
      "Retroflex ڑ merges into tapped ر in Zaban-i-Bohra; write پروسی (parosi).",
  },
  {
    pattern: /کھڑکی/g,
    replacement: "کھرکی",
    code: "BANNED_RETROFLEX",
    label: "Retroflex ڑ → ر",
    explanation:
      "Retroflex ڑ merges into tapped ر; write کھرکی (khirki).",
  },
  {
    pattern: /تھوڑو/g,
    replacement: "تھورو",
    code: "BANNED_RETROFLEX",
    label: "Retroflex ڑ → ر",
    explanation:
      "Retroflex ڑ merges into tapped ر; write تھورو (thoru).",
  },
  {
    pattern: /ڑ/g,
    replacement: "ر",
    code: "BANNED_RETROFLEX",
    label: "Banned retroflex ڑ",
    explanation:
      "Zaban-i-Bohra orthography bans the retroflex flap ڑ; replace with alveolar ر.",
  },
  // 2. Arabic yeh U+064A → Perso-Arabic ی U+06CC & Arabic kaf U+0643 → Perso-Arabic ک U+06A9
  {
    pattern: /\u064A/g,
    replacement: "\u06CC",
    code: "ARABIC_YEH",
    label: "Arabic ي → ی",
    explanation:
      "Use standard Perso-Arabic ی (U+06CC) rather than Arabic ي (U+064A), e.g., وعلیکم.",
  },
  {
    pattern: /\u0643/g,
    replacement: "\u06A9",
    code: "ARABIC_KAF",
    label: "Arabic ك → ک",
    explanation:
      "Use standard Perso-Arabic ک (U+06A9) rather than Arabic ك (U+0643), e.g., وعلیکم.",
  },
  // 3. Classic orthography slips
  {
    pattern: /شنظہ/g,
    replacement: "شنطہ",
    code: "ORTHOGRAPHY",
    label: "شنظہ → شنطہ",
    explanation:
      "šanṭa is spelled with ط (شنطہ), not ظ. For 1600s–1700s prose, kīs (کیس) or xurj (خرج) is preferred.",
  },
  {
    pattern: /طازہ/g,
    replacement: "تازہ",
    code: "ORTHOGRAPHY",
    label: "طازہ → تازہ",
    explanation:
      "Persian tāza ('fresh') is always spelled with ت (تازہ), not Arabic ط.",
  },
  {
    pattern: /کدی(?=\s+نہی|\s|$)/g,
    replacement: "کہی",
    code: "ORTHOGRAPHY",
    label: "کدی → کہی",
    explanation:
      "Use کہی (kahi) for 'anything'; کدی (kadi) means 'ever'.",
  },
  {
    pattern: /(^|\s)چھا(?=\s|$)/g,
    replacement: "$1چھ",
    code: "ORTHOGRAPHY",
    label: "چھا → چھ",
    explanation:
      "The numeral 'six' (chha) is written چھ without a trailing alif.",
  },
  {
    pattern: /ناوو/g,
    replacement: "نوو",
    code: "ORTHOGRAPHY",
    label: "ناوو → نوو",
    explanation:
      "Short-vowel navo/navu ('new') is spelled نوو without medial alif (which would read nāvo).",
  },
  {
    pattern: /ناوا/g,
    replacement: "نوا",
    code: "ORTHOGRAPHY",
    label: "ناوا → نوا",
    explanation:
      "Short-vowel navā ('new', pl.) is spelled نوا without medial alif.",
  },
  {
    pattern: /(^|\s)مبارح(?=\s|$)/g,
    replacement: "$1امبارح",
    code: "ORTHOGRAPHY",
    label: "مبارح → امبارح",
    explanation:
      "Zaban-i-Bohra forbids word-initial clusters; write امبارح (imbāriḥ).",
  },
  {
    pattern: /\bmbāriḥ\b|\bmbarih\b/gi,
    replacement: "imbāriḥ",
    code: "ORTHOGRAPHY",
    label: "mbāriḥ → imbāriḥ",
    explanation:
      "Resolve initial cluster mb- via prothetic i-: imbāriḥ.",
  },
  {
    pattern: /مفراج/g,
    replacement: "مفرج",
    code: "ORTHOGRAPHY",
    label: "مفراج → مفرج",
    explanation:
      "The Yemeni upper reception room is spelled مفرج (mafraj), not مفراج.",
  },
  {
    pattern: /تاجراں/g,
    replacement: "تاجران",
    code: "ORTHOGRAPHY",
    label: "تاجراں → تاجران",
    explanation:
      "Persian animate plural -ān takes dotted ن (تاجران), not nasal ں.",
  },
  {
    pattern: /دریائےِ/g,
    replacement: "دریائے",
    code: "ORTHOGRAPHY",
    label: "Double izafat",
    explanation:
      "دریائے already encodes the izafat vowel; omit the extra zer (دریائے تاپی).",
  },
  {
    pattern: /نکل وو/g,
    replacement: "نکلوو",
    code: "ORTHOGRAPHY",
    label: "نکل وو → نکلوو",
    explanation:
      "Write the infinitive nikalvu as a single closed word: نکلوو.",
  },
  // 4. Grammar slips
  {
    pattern: /\btārā dil\b|\btara dil\b/gi,
    replacement: "tāro dil",
    code: "GRAMMAR",
    label: "Gender agreement (dil)",
    explanation:
      "dil ('heart') is masculine singular in Zaban-i-Bohra; use tāro dil, not tārā dil.",
  },
  {
    pattern: /تارا دل/g,
    replacement: "تارو دل",
    code: "GRAMMAR",
    label: "تارا دل → تارو دل",
    explanation:
      "دل (dil) is masculine singular; possessive agrees as تارو دل (tāro dil).",
  },
  {
    pattern: /\bhaiše\b|\bhaishe\b/gi,
    replacement: "haše",
    code: "GRAMMAR",
    label: "haiše → haše / hoše",
    explanation:
      "Future/presumptive of hovu is haše (ہشے) or hoše (ہوشے), not haiše.",
  },
  {
    pattern: /ہیشے/g,
    replacement: "ہشے",
    code: "GRAMMAR",
    label: "ہیشے → ہشے",
    explanation:
      "Use ہشے (haše) or ہوشے (hoše) for 'will be / must be'.",
  },
  {
    pattern: /\b(e loko|ai loko|u|e)\s+e\s+([^.?!]*?\blāv[aāou]\b)/gi,
    replacement: "$1 $2",
    code: "GRAMMAR",
    label: "Non-ergative lāvu",
    explanation:
      "Like Urdu lānā, Gujarati-spine lāvu ('to bring') is non-ergative: drop the ergative postposition e.",
  },
  {
    pattern: /(اے لوکو)\s+اے\s+([^۔؟!]*?لاوا)/g,
    replacement: "$1 $2",
    code: "GRAMMAR",
    label: "Non-ergative لاوو",
    explanation:
      "لاوو (lāvu, 'to bring') is non-ergative like Urdu lānā; drop ergative اے.",
  },
  {
    pattern: /\b(e ādmi|e aadmi|e zalame|e loko|ai loko)\s+ne\s+([^.?!]*?\b(māru|maru|dīdhu|didhu|līdhu|lidhu|joyu|rākhā|rakha)\b)/gi,
    replacement: "$1 e $2",
    code: "GRAMMAR",
    label: "Ergative ne → e",
    explanation:
      "Zaban-i-Bohra uses Gujarati ergative e (not Hindi-Urdu ne); ne marks dative/accusative or 'and'.",
  },
  {
    pattern: /\bkapḍā\b|\bkapda\b/gi,
    replacement: "kaprā",
    code: "BANNED_RETROFLEX",
    label: "De-retroflexed kaprā",
    explanation:
      "Intervocalic retroflex flap merges to tapped r in Zaban-i-Bohra: kaprā.",
  },
  {
    pattern: /\bthoṛu\b|\bthodu\b/gi,
    replacement: "thoru",
    code: "BANNED_RETROFLEX",
    label: "De-retroflexed thoru",
    explanation:
      "Intervocalic retroflex flap merges to tapped r: thoru.",
  },
  // 5. Anachronism flags
  {
    pattern: /\bjawwāl\b|\bjawwal\b/gi,
    replacement: "fon",
    code: "ANACHRONISM",
    label: "Modern telecom loan",
    explanation:
      "jawwāl is modern Gulf telecom Arabic (anachronistic for 1600s–1720s Yemeni). Use fon (Modern Loan) for contemporary speech.",
  },
  {
    pattern: /جوال/g,
    replacement: "فون",
    code: "ANACHRONISM",
    label: "جوال → فون (Modern Loan)",
    explanation:
      "جوال is modern Gulf telecom slang; contemporary Rander Bohri uses فون (fon, Modern Loan).",
  },
  {
    pattern: /\bdardeše\b|\bdardeshe\b/gi,
    replacement: "ḥakī",
    code: "ANACHRONISM",
    label: "dardeše → ḥakī / sawālif",
    explanation:
      "dardeše feels modern Levantine; period Ottoman-Levantine/Basra Bohri uses ḥakī (حکی) or sawālif (سوالف).",
  },
  {
    pattern: /دردشے/g,
    replacement: "حکی",
    code: "ANACHRONISM",
    label: "دردشے → حکی / سوالف",
    explanation:
      "Replace modern دردشے with period Ottoman-Levantine حکی (ḥakī) or Basra سوالف (sawālif).",
  },
];

/**
 * Deterministic Bohri Spell, Orthography, Grammar & Anachronism Checker.
 * Runs instantly client-side and server-side (used both for "Did you mean?"
 * and as a post-check sanitizer on AI outputs).
 */
export function checkBohriInput(input: string): DidYouMeanResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { hasIssues: false, correctedText: "", issues: [] };
  }

  let corrected = trimmed;
  const issues: SpellIssue[] = [];
  const seenKeys = new Set<string>();

  // Pass 1: Deterministic rule checks
  for (const rule of SCRIPT_AND_GRAMMAR_RULES) {
    const match = corrected.match(rule.pattern);
    if (match) {
      const originalSnippet = match[0];
      const next = corrected.replace(rule.pattern, rule.replacement);
      if (next !== corrected) {
        const key = `${rule.code}:${rule.label}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          issues.push({
            code: rule.code,
            original: originalSnippet.trim(),
            suggestion: rule.replacement.replace(/\$\d/g, "").trim() || next,
            label: rule.label,
            explanation: rule.explanation,
          });
        }
        corrected = next;
      }
    }
  }

  // Pass 2: Fuzzy Levenshtein typo check against all 299 lexicon entries
  const tokens = corrected.split(/(\s+|[.,!?;:؟،۔]+)/);
  let fuzzyChanged = false;
  const rebuiltTokens = tokens.map((tok) => {
    const clean = tok.trim();
    if (!clean || /^[\s.,!?;:؟،۔]+$/.test(clean) || clean.length < 3) {
      return tok;
    }

    const isArabic = /[\u0600-\u06FF]/.test(clean);
    if (isArabic) {
      if (scriptSet.has(clean) || KNOWN_FUNCTION_WORDS.has(clean)) {
        return tok;
      }
      // Search lexicon scripts for distance === 1
      let bestMatch: string | null = null;
      let bestDist = 2;
      for (const entry of lexicon.entries) {
        if (Math.abs(entry.script.length - clean.length) > 1) continue;
        const d = levenshtein(clean, entry.script);
        if (d > 0 && d < bestDist) {
          bestDist = d;
          bestMatch = entry.script;
        }
      }
      if (bestMatch) {
        const key = `FUZZY:${clean}->${bestMatch}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          issues.push({
            code: "FUZZY_TYPO",
            original: clean,
            suggestion: bestMatch,
            label: `${clean} → ${bestMatch}`,
            explanation: `Possible spelling slip; closest lexicon entry is ${bestMatch}.`,
          });
        }
        fuzzyChanged = true;
        return bestMatch;
      }
      return tok;
    }

    // Latin/Romanized Bohri fuzzy check
    const norm = stripDiacritics(clean.toLowerCase());
    if (romanNormalizedMap.has(norm) || KNOWN_FUNCTION_WORDS.has(norm)) {
      return tok;
    }
    if (norm.length >= 4) {
      let bestRoman: string | null = null;
      let bestDist = 2;
      for (const [normKey, canonical] of romanNormalizedMap.entries()) {
        if (Math.abs(normKey.length - norm.length) > 1) continue;
        const d = levenshtein(norm, normKey);
        if (d > 0 && d < bestDist) {
          bestDist = d;
          bestRoman = canonical;
        }
      }
      if (bestRoman) {
        const key = `FUZZY:${clean}->${bestRoman}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          issues.push({
            code: "FUZZY_TYPO",
            original: clean,
            suggestion: bestRoman,
            label: `${clean} → ${bestRoman}`,
            explanation: `Possible typo; closest lexicon form is ${bestRoman}.`,
          });
        }
        fuzzyChanged = true;
        return bestRoman;
      }
    }
    return tok;
  });

  if (fuzzyChanged) {
    corrected = rebuiltTokens.join("");
  }

  return {
    hasIssues: issues.length > 0,
    correctedText: corrected,
    issues,
  };
}

/**
 * Post-check sanitizer for AI-generated Perso-Arabic script output.
 */
export function sanitizeAiScript(script: string): {
  cleaned: string;
  wasSanitized: boolean;
} {
  let cleaned = script
    .replace(/\u064A/g, "\u06CC")
    .replace(/\u0643/g, "\u06A9")
    .replace(/ڑ/g, "ر")
    .replace(/شنظہ/g, "شنطہ")
    .replace(/طازہ/g, "تازہ")
    .replace(/دریائےِ/g, "دریائے")
    .replace(/تاجراں/g, "تاجران")
    .replace(/مفراج/g, "مفرج");
  cleaned = cleaned.trim();
  return { cleaned, wasSanitized: cleaned !== script.trim() };
}
