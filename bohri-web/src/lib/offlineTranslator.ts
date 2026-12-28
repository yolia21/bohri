import calibrationJson from "@/data/calibration.json";
import lexiconJson from "@/data/lexicon.json";
import showcaseJson from "@/data/showcase.json";
import { checkBohriInput, stripDiacritics } from "@/lib/spellChecker";
import type {
  CalibrationSentence,
  EtymologyTag,
  LexiconData,
  LexiconEntry,
  ShowcaseData,
  TranslationDirection,
  TranslationRegister,
  TranslationResponse,
  WordBreakdownToken,
} from "@/types/language";

const lexicon = lexiconJson as LexiconData;
const calibration = (calibrationJson as { sentences: CalibrationSentence[] })
  .sentences;
const showcase = showcaseJson as ShowcaseData;

interface GrammarParticleInfo {
  script: string;
  roman: string;
  ipa: string;
  gloss: string;
  role: string;
  etymology: EtymologyTag;
}

const GRAMMAR_PARTICLES: Record<string, GrammarParticleInfo> = {
  u: { script: "او", roman: "u", ipa: "/uː/", gloss: "he / that", role: "3SG.DIST", etymology: "Guj" },
  e: { script: "اے", roman: "e", ipa: "/eː/", gloss: "he / she / ERG", role: "3SG / ERG", etymology: "Guj" },
  ai: { script: "اَے", roman: "ai", ipa: "/əi/", gloss: "this / these", role: "DEM.PROX", etymology: "Guj" },
  hu: { script: "ہوں", roman: "hũ", ipa: "/hũː/", gloss: "I", role: "1SG.DIR", etymology: "Guj" },
  mai: { script: "میں", roman: "maĩ", ipa: "/məĩ/", gloss: "I (erg.)", role: "1SG.ERG", etymology: "Guj" },
  me: { script: "مے", roman: "me", ipa: "/meː/", gloss: "I (erg.)", role: "1SG.ERG", etymology: "Guj" },
  mane: { script: "منے", roman: "mane", ipa: "/məneː/", gloss: "to me / me", role: "1SG.DAT/ACC", etymology: "Guj" },
  tu: { script: "تو", roman: "tu", ipa: "/t̪uː/", gloss: "you (sg.)", role: "2SG", etymology: "Guj" },
  tame: { script: "تمے", roman: "tame", ipa: "/t̪əmeː/", gloss: "you (pl./pol.)", role: "2PL", etymology: "Guj" },
  ame: { script: "امے", roman: "ame", ipa: "/əmeː/", gloss: "we (excl.)", role: "1PL.EXCL", etymology: "Guj" },
  mara: { script: "مارا", roman: "mārā", ipa: "/mɑːɾɑː/", gloss: "my", role: "1SG.POSS", etymology: "Guj" },
  tara: { script: "تارا", roman: "tārā", ipa: "/t̪ɑːɾɑː/", gloss: "your (obl./pl.)", role: "2SG.POSS", etymology: "Guj" },
  taro: { script: "تارو", roman: "tāro", ipa: "/t̪ɑːɾoː/", gloss: "your (m.sg.)", role: "2SG.POSS.M", etymology: "Guj" },
  apna: { script: "اپنا", roman: "apnā", ipa: "/əpnɑː/", gloss: "one's own", role: "REFL.POSS", etymology: "Guj" },
  lokon: { script: "لوکوں", roman: "lokon", ipa: "/loːkõː/", gloss: "people (3pl.)", role: "PL", etymology: "Guj" },
  chhu: { script: "چھوں", roman: "chhũ", ipa: "/tʃʰũː/", gloss: "am", role: "COP.1SG", etymology: "Guj" },
  chhe: { script: "چھے", roman: "chhe", ipa: "/tʃʰeː/", gloss: "is / are", role: "COP.PRS", etymology: "Guj" },
  uto: { script: "اتو", roman: "uto", ipa: "/ʊt̪oː/", gloss: "was (m.)", role: "COP.PST.M", etymology: "Guj" },
  uthi: { script: "اٹھی", roman: "uthi", ipa: "/ʊtʰiː/", gloss: "was / woke (f.)", role: "PST.F.SG", etymology: "Guj" },
  ma: { script: "ماں", roman: "mã", ipa: "/mɑ̃ː/", gloss: "in", role: "LOC", etymology: "Guj" },
  par: { script: "پر", roman: "par", ipa: "/pəɾ/", gloss: "on / at", role: "SUP", etymology: "Guj" },
  thi: { script: "تھی", roman: "thi", ipa: "/t̪ʰiː/", gloss: "from", role: "ABL", etymology: "Guj" },
  sathe: { script: "ساتھے", roman: "sāthe", ipa: "/sɑːt̪ʰeː/", gloss: "with", role: "COM", etymology: "Guj" },
  no: { script: "نو", roman: "no", ipa: "/noː/", gloss: "of (m.)", role: "GEN.M", etymology: "Guj" },
  ni: { script: "نی", roman: "ni", ipa: "/niː/", gloss: "of (f.)", role: "GEN.F", etymology: "Guj" },
  nu: { script: "نو", roman: "nu", ipa: "/nʊ/", gloss: "of (n.)", role: "GEN.N", etymology: "Guj" },
  na: { script: "نا", roman: "nā", ipa: "/nɑː/", gloss: "of (obl./pl.)", role: "GEN.OBL", etymology: "Guj" },
  to: { script: "تو", roman: "to", ipa: "/t̪oː/", gloss: "then / so", role: "CONJ", etymology: "Guj" },
  ke: { script: "کہ", roman: "ke", ipa: "/keː/", gloss: "that / or", role: "COMP", etymology: "Farsi 1400s–1750s" },
  gayo: { script: "گیو", roman: "gayo", ipa: "/gəjoː/", gloss: "went (m.sg.)", role: "V.PST.M.SG", etymology: "Guj" },
  ayo: { script: "آیو", roman: "āyo", ipa: "/ɑːjoː/", gloss: "came (m.sg.)", role: "V.PST.M.SG", etymology: "Guj" },
  aya: { script: "آیا", roman: "āyā", ipa: "/ɑːjɑː/", gloss: "came (pl.)", role: "V.PST.PL", etymology: "Guj" },
  avo: { script: "آوو", roman: "āvo", ipa: "/ɑːʋoː/", gloss: "came / come", role: "V.PST/IMP", etymology: "Guj" },
  rama: { script: "رما", roman: "ramā", ipa: "/ɾəmɑː/", gloss: "played (pl.)", role: "V.PST.PL", etymology: "Guj" },
  maru: { script: "مارو", roman: "māru", ipa: "/mɑːɾʊ/", gloss: "hit (default)", role: "V.PST.N", etymology: "Guj" },
  rakha: { script: "راکھا", roman: "rākhā", ipa: "/ɾɑːkʰɑː/", gloss: "kept (pl.)", role: "V.PST.PL", etymology: "Guj" },
  didhu: { script: "دیدھو", roman: "dīdhu", ipa: "/d̪iːd̪ʰʊ/", gloss: "gave", role: "V.PST.N", etymology: "Guj" },
  lidhu: { script: "لیدھو", roman: "līdhu", ipa: "/liːd̪ʰʊ/", gloss: "took (comp.)", role: "V.VEC.PST", etymology: "Guj" },
  lai: { script: "لئی", roman: "lai", ipa: "/ləiː/", gloss: "having taken", role: "V.STEM", etymology: "Guj" },
  joyu: { script: "جویو", roman: "joyu", ipa: "/dʒoːjʊ/", gloss: "saw", role: "V.PST.N", etymology: "Guj" },
  pera: { script: "پیرا", roman: "perā", ipa: "/peːɾɑː/", gloss: "wore (pl.)", role: "V.PST.PL", etymology: "Guj" },
  nikla: { script: "نکلا", roman: "niklā", ipa: "/nɪklɑː/", gloss: "left (pl.)", role: "V.PST.PL", etymology: "Guj" },
  nikalva: { script: "نکلوا", roman: "nikalvā", ipa: "/nɪkəlʋɑː/", gloss: "to leave", role: "INF.OBL", etymology: "Guj" },
  mangti: { script: "مانگتی", roman: "māngti", ipa: "/mɑːŋgt̪iː/", gloss: "wanting (f.)", role: "PTCP.F.SG", etymology: "Guj" },
  hasva: { script: "ہسوا", roman: "hasvā", ipa: "/həsʋɑː/", gloss: "to laugh", role: "INF.OBL", etymology: "Guj" },
  laga: { script: "لاگا", roman: "lāgā", ipa: "/lɑːgɑː/", gloss: "began (pl.)", role: "V.INCEP.PL", etymology: "Guj" },
  lago: { script: "لاگو", roman: "lāgo", ipa: "/lɑːgoː/", gloss: "took / felt", role: "V.PST.M.SG", etymology: "Guj" },
  swi: { script: "سوی", roman: "swi", ipa: "/sʋiː/", gloss: "having slept", role: "V.CP", etymology: "Guj" },
  beso: { script: "بیسو", roman: "beso", ipa: "/beːsoː/", gloss: "sit!", role: "V.IMP", etymology: "Guj" },
  bolo: { script: "بولو", roman: "bolo", ipa: "/boːloː/", gloss: "speak!", role: "V.IMP", etymology: "Guj" },
  vaje: { script: "واجے", roman: "vāje", ipa: "/ʋɑːdʒeː/", gloss: "o'clock", role: "ADV.TIME", etymology: "Guj" },
  nava: { script: "نوا", roman: "navā", ipa: "/nəʋɑː/", gloss: "new (pl.)", role: "ADJ.PL", etymology: "Guj" },
  kamra: { script: "کمرا", roman: "kamrā", ipa: "/kəmɾɑː/", gloss: "room (obl.)", role: "N.OBL", etymology: "Port 1510s–1600s" },
  ya: { script: "یا", roman: "yā", ipa: "/jɑː/", gloss: "O / my (voc.)", role: "VOC", etymology: "Classical/Shared Ar" },
  karsu: { script: "کرشو", roman: "karšu", ipa: "/kəɾʃʊ/", gloss: "we will do", role: "V.FUT.1PL", etymology: "Guj" },
  lavu: { script: "لاووں", roman: "lāvũ", ipa: "/lɑːʋũː/", gloss: "I bring", role: "V.1SG", etymology: "Guj" },
  lava: { script: "لاوا", roman: "lāvā", ipa: "/lɑːʋɑː/", gloss: "brought (pl.)", role: "V.PST.PL", etymology: "Guj" },
  thayo: { script: "تھایو", roman: "thāyo", ipa: "/t̪ʰɑːjoː/", gloss: "happened", role: "V.PST.M.SG", etymology: "Guj" },
  karo: { script: "کرو", roman: "karo", ipa: "/kəɾoː/", gloss: "do!", role: "V.IMP", etymology: "Guj" },
  karva: { script: "کروا", roman: "karvā", ipa: "/kəɾʋɑː/", gloss: "to do", role: "INF.OBL", etymology: "Guj" },
};

const SCRIPT_TO_PARTICLE = new Map<string, GrammarParticleInfo>();
for (const info of Object.values(GRAMMAR_PARTICLES)) {
  SCRIPT_TO_PARTICLE.set(info.script, info);
}

const SCRIPT_TO_ENTRY = new Map<string, LexiconEntry>();
const ROMAN_TO_ENTRY = new Map<string, LexiconEntry>();
for (const e of lexicon.entries) {
  if (!SCRIPT_TO_ENTRY.has(e.script)) SCRIPT_TO_ENTRY.set(e.script, e);
  ROMAN_TO_ENTRY.set(stripDiacritics(e.romanization.toLowerCase()), e);
}

interface PhrasePair {
  en: string;
  script: string;
  roman: string;
  adabiScript?: string;
  adabiRoman?: string;
  note: string;
}

const BUILTIN_PHRASES: PhrasePair[] = [
  {
    en: "he went to the shop",
    script: "او دکان گیو۔",
    roman: "U dukān gayo.",
    adabiScript: "او دکان پر روانہ تھایو۔",
    adabiRoman: "U dukān par rawāna thāyo.",
    note: "Bare directional noun dukān without postposition + colloquial past intransitive gayo.",
  },
  {
    en: "yesterday we played games",
    script: "کالے امے بازی رما۔",
    roman: "Kāle ame bāzi ramā.",
    adabiScript: "امبارح امے بازی رما ہتا۔",
    adabiRoman: "Imbāriḥ ame bāzi ramā hatā.",
    note: "Exclusive 1pl ame + Persian bāzi + colloquial -y--less past plural ramā.",
  },
  {
    en: "she woke up in a very bad mood",
    script: "اے بو خراب مزاج ماں سوی نے اٹھی۔",
    roman: "E bo xarāb mizāj mã swi ne uṭhi.",
    adabiScript: "اے نہایت خراب مزاج ماں سوی نے اٹھی۔",
    adabiRoman: "E nihāyat xarāb mizāj mã swi ne uṭhi.",
    note: "Persian xarāb mizāj inside Randeri locative mã and conjunctive participle swi ne uṭhi.",
  },
  {
    en: "they left home at seven o'clock",
    script: "اے لوکوں سات واجے گھر تھی نکلا۔",
    roman: "E lokon sāt vāje ghar-thi niklā.",
    adabiScript: "اے لوکوں ساعہ سات اے بیت تھی روانہ تھایا۔",
    adabiRoman: "E lokon sā'a sāt e bait-thi rawāna thāyā.",
    note: "Colloquial 3pl e lokon + ablative -thi + past plural niklā.",
  },
  {
    en: "that man hit me",
    script: "اے آدمی اے منے مارو۔",
    roman: "E ādmi e mane māru.",
    adabiScript: "اے مرد اے منے مارو۔",
    adabiRoman: "E mard e mane māru.",
    note: "Split-ergative past transitive: ergative e + dative/accusative mane + default neuter past māru.",
  },
  {
    en: "i kept the money there",
    script: "میں فلوس تاں راکھا۔",
    roman: "Maĩ fulūs tã rākhā.",
    adabiScript: "میں فلوس تاں راکھا ہتا۔",
    adabiRoman: "Maĩ fulūs tã rākhā hatā.",
    note: "1225–1300s Iraqi mercantile fulūs triggers plural verb agreement rākhā.",
  },
  {
    en: "you sit here tomorrow and don't say anything",
    script: "تو ایاں بیسو کالے نے کہی نہی بولو۔",
    roman: "Tu aiyã beso kāle ne kahi nahi bolo.",
    adabiScript: "آپ ایاں تشریف راکھو نے کہی نہی بولو۔",
    adabiRoman: "Āp aiyã tašrīf rākho ne kahi nahi bolo.",
    note: "Randeri domestic imperative with کہی (kahi, 'anything') and negator nahi.",
  },
  {
    en: "these people took my phone",
    script: "اے لوکو اے مارا فون لئی لیدھو۔",
    roman: "Ai loko e mārā fon lai līdhu.",
    note: "Modern Loan fon inside proximal plural ergative ai loko e + completive vector verb lai līdhu.",
  },
  {
    en: "he gave me a bag",
    script: "اے منے کیس دیدھو۔",
    roman: "E mane kīs dīdhu.",
    adabiScript: "اے منے خرج دیدھو۔",
    adabiRoman: "E mane xurj dīdhu.",
    note: "Ottoman-Levantine kīs (cloth bag/pouch) or xurj (woven satchel) + irregular past dīdhu.",
  },
  {
    en: "came home and i saw all this in my room",
    script: "گھر آوو نے میں اپنا کمرا ماں اَے سو جویو۔",
    roman: "Ghar āvo ne maĩ apnā kamrā mã ai so joyu.",
    adabiScript: "بیت آوو نے میں اپنا کمرا ماں اَے کل جویو۔",
    adabiRoman: "Bait āvo ne maĩ apnā kamrā mã ai kull joyu.",
    note: "Portuguese kamro (oblique kamrā before mã) + Gujarati so ('all', < sau).",
  },
  {
    en: "she wanted to leave home at six o'clock",
    script: "اے چھ واجے گھر تھی نکلوا مانگتی اٹھی۔",
    roman: "E chha vāje ghar-thi nikalvā māngti uthi.",
    adabiScript: "اے ساعہ چھ اے بیت تھی نکلوا مانگتی ہتی۔",
    adabiRoman: "E sā'a chha e bait-thi nikalvā māngti hati.",
    note: "Desiderative -vā māngti + Bazaar past copula uthi (< hati).",
  },
  {
    en: "when i wore new clothes they began to laugh at me",
    script: "مے جیوار نوا کپرا پیرا تو اے لوکو مارا پر ہسوا لاگا۔",
    roman: "Me jevār navā kaprā perā to e loko mārā par hasvā lāgā.",
    note: "De-retroflexed kaprā, short-vowel navā, correlative jevār...to, and inceptive -vā lāgā.",
  },
  {
    en: "peace be upon you my brother what is new",
    script: "السلام علیکم یا اخی! شکو ماکو؟",
    roman: "Assalām-u-alaikum yā axi! Šaku māku?",
    adabiScript: "السلام علیکم یا اخی! آپ نو مزاج شلون چھے؟",
    adabiRoman: "Assalām-u-alaikum yā axi! Āp no mizāj šlon chhe?",
    note: "Classic Rander greeting combining pan-Islamic salām, Yemeni yā axi, and Ottoman-Basra šaku māku.",
  },
  {
    en: "come on let's drink coffee and chat",
    script: "یلا، قہوہ پی نے حکی کرشو!",
    roman: "Yallā, gahwa pi ne ḥakī karšu!",
    adabiScript: "یلا، قہوہ پی نے گفتگو کرشو!",
    adabiRoman: "Yallā, qahwa pi ne guftagū karšu!",
    note: "Yemeni yallā + Mocha gahwa + Gujarati conjunctive pi ne + Ottoman-Levantine ḥakī karšu.",
  },
];

// Also index calibration & dialogue turns
for (const c of calibration) {
  BUILTIN_PHRASES.push({
    en: c.baseline.toLowerCase(),
    script: c.script,
    roman: c.romanization,
    note: c.note,
  });
}
for (const t of showcase.dialogue.turns) {
  BUILTIN_PHRASES.push({
    en: t.english.toLowerCase(),
    script: t.script,
    roman: t.romanization,
    note: `Dialogue 7.1 (${t.speaker}, c. 1700–1720 Rander Bazaar register).`,
  });
}

export function buildWordBreakdown(
  scriptText: string,
  romanText: string
): WordBreakdownToken[] {
  const sTokens = scriptText
    .replace(/[۔؟!،.,;:—–]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const rTokens = romanText
    .replace(/[.,!?;:—–]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const count = Math.max(sTokens.length, rTokens.length);
  const result: WordBreakdownToken[] = [];

  for (let i = 0; i < count; i++) {
    const rawS = sTokens[i] || "";
    const rawR = rTokens[i] || "";
    const normR = stripDiacritics(rawR.toLowerCase()).replace(/-.*/, "");

    const entry =
      (rawS && SCRIPT_TO_ENTRY.get(rawS)) ||
      (normR && ROMAN_TO_ENTRY.get(normR)) ||
      undefined;

    if (entry) {
      result.push({
        surface_script: rawS || entry.script,
        romanization: rawR || entry.romanization,
        ipa: entry.ipa,
        gloss: entry.meaning.split(",")[0].trim(),
        grammar_role: entry.pos.toUpperCase().replace(".", ""),
        etymology: entry.etymology,
        lemma: entry.romanization,
        pos: entry.pos,
        register: entry.register,
        origin_note: entry.origin_note,
      });
      continue;
    }

    const part =
      (rawS && SCRIPT_TO_PARTICLE.get(rawS)) ||
      (normR && GRAMMAR_PARTICLES[normR]) ||
      undefined;

    if (part) {
      result.push({
        surface_script: rawS || part.script,
        romanization: rawR || part.roman,
        ipa: part.ipa,
        gloss: part.gloss,
        grammar_role: part.role,
        etymology: part.etymology,
      });
      continue;
    }

    // Fallback token
    result.push({
      surface_script: rawS || rawR,
      romanization: rawR || rawS,
      ipa: `/${normR || "…"}/`,
      gloss: rawR || rawS,
      grammar_role: rawS.includes("ِ") || rawS.includes("ئے") ? "IZAFAT" : "TOKEN",
      etymology: "Unknown",
    });
  }

  return result;
}

export function offlineTranslate(
  input: string,
  direction: TranslationDirection,
  register: TranslationRegister
): TranslationResponse {
  const trimmed = input.trim();
  const normInput = stripDiacritics(trimmed.toLowerCase())
    .replace(/[.,!?;:؟،۔'"]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (direction === "bohri-to-en") {
    const dym = checkBohriInput(trimmed);
    const workingText = dym.hasIssues ? dym.correctedText : trimmed;
    const normWorking = stripDiacritics(workingText.toLowerCase())
      .replace(/[.,!?;:؟،۔'"]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    // Check exact/near match against built-in phrases
    for (const p of BUILTIN_PHRASES) {
      const pScriptNorm = p.script.replace(/[۔؟!،.,;:—–]/g, "").trim();
      const pRomanNorm = stripDiacritics(p.roman.toLowerCase())
        .replace(/[.,!?;:؟،۔'"]/g, "")
        .trim();
      if (
        workingText.replace(/[۔؟!،.,;:—–]/g, "").trim() === pScriptNorm ||
        normWorking === pRomanNorm
      ) {
        const breakdown = buildWordBreakdown(p.script, p.roman);
        return {
          translation_script: p.script,
          translation_roman: p.roman,
          translation_english:
            p.en.charAt(0).toUpperCase() + p.en.slice(1) + ".",
          ipa: breakdown.map((b) => b.ipa.replace(/^\/|\/$/g, "")).join(" "),
          register_used: register,
          alt_register:
            p.adabiScript && p.adabiRoman
              ? {
                  register: register === "Bazaar" ? "Adabi" : "Bazaar",
                  script: register === "Bazaar" ? p.adabiScript : p.script,
                  roman: register === "Bazaar" ? p.adabiRoman : p.roman,
                }
              : undefined,
          did_you_mean: dym.hasIssues ? dym : null,
          word_breakdown: breakdown,
          grammar_note: p.note,
          engine: "offline-dictionary",
        };
      }
    }

    // Token-by-token lookup over all 299 entries + particles
    const isArabic = /[\u0600-\u06FF]/.test(workingText);
    const breakdown = buildWordBreakdown(
      isArabic ? workingText : "",
      isArabic ? "" : workingText
    );
    const englishGloss = breakdown.map((t) => t.gloss).join(" ");
    return {
      translation_script: breakdown.map((t) => t.surface_script).join(" "),
      translation_roman: breakdown.map((t) => t.romanization).join(" "),
      translation_english: englishGloss,
      ipa: `/${breakdown.map((b) => b.ipa.replace(/^\/|\/$/g, "")).join(" ")}/`,
      register_used: register,
      did_you_mean: dym.hasIssues ? dym : null,
      word_breakdown: breakdown,
      grammar_note:
        "Offline Dictionary Mode: word-by-word lookup across all 299 lexicon entries and Randeri Gujarati grammar particles. Add GEMINI_API_KEY for full syntactic AI translation.",
      engine: "offline-dictionary",
    };
  }

  // English -> Bohri
  for (const p of BUILTIN_PHRASES) {
    const pEnNorm = p.en
      .replace(/[.,!?;:'"]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (normInput === pEnNorm || pEnNorm.includes(normInput) && normInput.length >= 12) {
      const useAdabi = register === "Adabi" && p.adabiScript && p.adabiRoman;
      const scriptOut = useAdabi ? p.adabiScript! : p.script;
      const romanOut = useAdabi ? p.adabiRoman! : p.roman;
      const breakdown = buildWordBreakdown(scriptOut, romanOut);
      return {
        translation_script: scriptOut,
        translation_roman: romanOut,
        ipa: `/${breakdown.map((b) => b.ipa.replace(/^\/|\/$/g, "")).join(" ")}/`,
        register_used: register,
        alt_register:
          p.adabiScript && p.adabiRoman
            ? {
                register: register === "Bazaar" ? "Adabi" : "Bazaar",
                script: register === "Bazaar" ? p.adabiScript : p.script,
                roman: register === "Bazaar" ? p.adabiRoman : p.roman,
              }
            : undefined,
        did_you_mean: null,
        word_breakdown: breakdown,
        grammar_note: p.note,
        engine: "offline-dictionary",
      };
    }
  }

  // Keyword dictionary assembly for English -> Bohri
  const words = normInput.split(" ").filter(Boolean);
  const matchedTokens: WordBreakdownToken[] = [];
  for (const w of words) {
    if (["the", "a", "an", "of", "to"].includes(w)) continue;
    const exactEntry = lexicon.entries.find((e) => {
      const meanings = e.meaning
        .toLowerCase()
        .split(/[,;/()]/)
        .map((s) => s.trim());
      return meanings.includes(w) || meanings.includes(`to ${w}`);
    });
    const partialEntry =
      exactEntry ||
      lexicon.entries.find((e) => e.meaning.toLowerCase().includes(w));

    if (partialEntry) {
      matchedTokens.push({
        surface_script: partialEntry.script,
        romanization: partialEntry.romanization,
        ipa: partialEntry.ipa,
        gloss: partialEntry.meaning.split(",")[0].trim(),
        grammar_role: partialEntry.pos.toUpperCase().replace(".", ""),
        etymology: partialEntry.etymology,
        lemma: partialEntry.romanization,
        pos: partialEntry.pos,
        register: partialEntry.register,
        origin_note: partialEntry.origin_note,
      });
    } else if (w === "i") {
      matchedTokens.push({
        surface_script: "ہوں",
        romanization: "hũ",
        ipa: "/hũː/",
        gloss: "I",
        grammar_role: "1SG",
        etymology: "Guj",
      });
    } else if (w === "you") {
      matchedTokens.push({
        surface_script: "تو",
        romanization: "tu",
        ipa: "/t̪uː/",
        gloss: "you",
        grammar_role: "2SG",
        etymology: "Guj",
      });
    } else if (w === "we") {
      matchedTokens.push({
        surface_script: "امے",
        romanization: "ame",
        ipa: "/əmeː/",
        gloss: "we (excl.)",
        grammar_role: "1PL.EXCL",
        etymology: "Guj",
      });
    } else if (w === "in") {
      matchedTokens.push({
        surface_script: "ماں",
        romanization: "mã",
        ipa: "/mɑ̃ː/",
        gloss: "in",
        grammar_role: "LOC",
        etymology: "Guj",
      });
    } else if (w === "from") {
      matchedTokens.push({
        surface_script: "تھی",
        romanization: "thi",
        ipa: "/t̪ʰiː/",
        gloss: "from",
        grammar_role: "ABL",
        etymology: "Guj",
      });
    } else if (w === "and") {
      matchedTokens.push({
        surface_script: "نے",
        romanization: "ne",
        ipa: "/neː/",
        gloss: "and",
        grammar_role: "CONJ",
        etymology: "Guj",
      });
    }
  }

  if (matchedTokens.length === 0) {
    return {
      translation_script: "—",
      translation_roman: "No exact offline match found",
      ipa: "/—/",
      register_used: register,
      did_you_mean: null,
      word_breakdown: [],
      grammar_note:
        "Offline Dictionary Mode matched no lexicon entries for that phrase. Try one of the preset sentences, search single words (e.g., coffee, port, shop, veranda), or configure GEMINI_API_KEY for full open-ended AI translation.",
      engine: "offline-dictionary",
    };
  }

  return {
    translation_script: matchedTokens.map((t) => t.surface_script).join(" "),
    translation_roman: matchedTokens.map((t) => t.romanization).join(" "),
    ipa: `/${matchedTokens.map((t) => t.ipa.replace(/^\/|\/$/g, "")).join(" ")}/`,
    register_used: register,
    did_you_mean: null,
    word_breakdown: matchedTokens,
    grammar_note:
      "Offline Dictionary Mode: lexical lookup over the 299-word lexicon (SOV verb inflection requires Live AI Grounded Mode via GEMINI_API_KEY).",
    engine: "offline-dictionary",
  };
}
