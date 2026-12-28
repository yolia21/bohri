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

interface MorphEntry {
  script: string;
  roman: string;
  ipa: string;
  gloss: string;
  role: string;
  etymology: EtymologyTag;
  lemma?: string;
}

/**
 * Complete morphology, inflected verb, greeting, postposition & proper-noun table
 * covering all 12 calibration sentences (Bazaar & Adabi) and Dialogue 7.1 turns.
 */
const MORPH_TABLE: MorphEntry[] = [
  // Multi-word greetings & idioms (matched as single atomic chunks)
  { script: "السلام علیکم", roman: "Assalām-u-alaikum", ipa: "/əssəlɑːmʊ ələikʊm/", gloss: "peace be upon you", role: "GREET", etymology: "Classical/Shared Ar", lemma: "salām" },
  { script: "وعلیکم السلام", roman: "Wa-alaikum-us-salām", ipa: "/ʋə ələikʊmʊs səlɑːm/", gloss: "and peace be upon you", role: "GREET", etymology: "Classical/Shared Ar", lemma: "salām" },
  { script: "ما بیش", roman: "mā bīš", ipa: "/mɑː biːʃ/", gloss: "there is none / no worries", role: "NEG.EX", etymology: "Yemeni Ar 1500s–1720s" },
  { script: "شکو ماکو", roman: "šaku māku", ipa: "/ʃəkʊ mɑːkʊ/", gloss: "what's up / what's new", role: "GREET", etymology: "Basra Ar 1600s–1700s" },

  // Proper nouns & demonyms
  { script: "مخا", roman: "Muxā", ipa: "/mʊxɑː/", gloss: "Mocha (Yemen)", role: "PROPN", etymology: "Yemeni Ar 1500s–1720s" },
  { script: "عدن", roman: "Adan", ipa: "/əd̪ən/", gloss: "Aden (Yemen)", role: "PROPN", etymology: "Yemeni Ar 1500s–1720s" },
  { script: "حضرموت", roman: "Ḥaẓramaut", ipa: "/həzɾəməut̪/", gloss: "Hadhramaut", role: "PROPN", etymology: "Yemeni Ar 1500s–1720s" },
  { script: "سقطری", roman: "Suquṭri", ipa: "/sʊqʊtɾiː/", gloss: "Socotri", role: "ADJ.PROPN", etymology: "Yemeni Ar 1500s–1720s" },
  { script: "سورت", roman: "Sūrat", ipa: "/suːɾət̪/", gloss: "Surat", role: "PROPN", etymology: "Guj" },
  { script: "راندیر", roman: "Rānder", ipa: "/ɾɑːnd̪eːɾ/", gloss: "Rander", role: "PROPN", etymology: "Guj" },
  { script: "بصرہ", roman: "Baṣra", ipa: "/bəsɾə/", gloss: "Basra (Iraq)", role: "PROPN", etymology: "Basra Ar 1600s–1700s" },
  { script: "حلبی", roman: "Ḥalabi", ipa: "/hələbiː/", gloss: "Aleppine (from Aleppo)", role: "ADJ.PROPN", etymology: "Levantine Ar 1500s–1750s" },

  // Pronouns, possessives & demonstratives
  { script: "او", roman: "u", ipa: "/uː/", gloss: "he / that", role: "3SG.DIST", etymology: "Guj" },
  { script: "اے", roman: "e", ipa: "/eː/", gloss: "he / she", role: "3SG", etymology: "Guj" },
  { script: "اَے", roman: "ai", ipa: "/əi/", gloss: "this / these", role: "DEM.PROX", etymology: "Guj" },
  { script: "ہوں", roman: "hũ", ipa: "/hũː/", gloss: "I", role: "1SG.DIR", etymology: "Guj" },
  { script: "میں", roman: "maĩ", ipa: "/məĩ/", gloss: "I (erg.)", role: "1SG.ERG", etymology: "Guj" },
  { script: "مے", roman: "me", ipa: "/meː/", gloss: "I (erg.)", role: "1SG.ERG", etymology: "Guj" },
  { script: "منے", roman: "mane", ipa: "/məneː/", gloss: "to me / me", role: "1SG.DAT/ACC", etymology: "Guj" },
  { script: "تو", roman: "tu", ipa: "/t̪uː/", gloss: "you (sg.)", role: "2SG", etymology: "Guj" },
  { script: "تمے", roman: "tame", ipa: "/t̪əmeː/", gloss: "you (pl./pol.)", role: "2PL", etymology: "Guj" },
  { script: "آپ", roman: "āp", ipa: "/ɑːp/", gloss: "you (formal)", role: "2PL.ADABI", etymology: "Guj" },
  { script: "امے", roman: "ame", ipa: "/əmeː/", gloss: "we (excl.)", role: "1PL.EXCL", etymology: "Guj" },
  { script: "مارا", roman: "mārā", ipa: "/mɑːɾɑː/", gloss: "my", role: "1SG.POSS", etymology: "Guj" },
  { script: "تارا", roman: "tārā", ipa: "/t̪ɑːɾɑː/", gloss: "your (obl./pl.)", role: "2SG.POSS", etymology: "Guj" },
  { script: "تارو", roman: "tāro", ipa: "/t̪ɑːɾoː/", gloss: "your (m.sg.)", role: "2SG.POSS.M", etymology: "Guj" },
  { script: "اپنا", roman: "apnā", ipa: "/əpnɑː/", gloss: "one's own", role: "REFL.POSS", etymology: "Guj" },
  { script: "لوکوں", roman: "lokon", ipa: "/loːkõː/", gloss: "people (3pl.)", role: "N.PL", etymology: "Guj", lemma: "loko" },

  // Postpositions, conjunctions & particles
  { script: "ماں", roman: "mã", ipa: "/mɑ̃ː/", gloss: "in", role: "LOC", etymology: "Guj" },
  { script: "پر", roman: "par", ipa: "/pəɾ/", gloss: "on / at", role: "SUP", etymology: "Guj" },
  { script: "تھی", roman: "thi", ipa: "/t̪ʰiː/", gloss: "from", role: "ABL", etymology: "Guj" },
  { script: "ساتھے", roman: "sāthe", ipa: "/sɑːt̪ʰeː/", gloss: "with", role: "COM", etymology: "Guj" },
  { script: "نو", roman: "no", ipa: "/noː/", gloss: "of (m./n.)", role: "GEN", etymology: "Guj" },
  { script: "نی", roman: "ni", ipa: "/niː/", gloss: "of (f.)", role: "GEN.F", etymology: "Guj" },
  { script: "نا", roman: "nā", ipa: "/nɑː/", gloss: "of (obl./pl.)", role: "GEN.OBL", etymology: "Guj" },
  { script: "والی", roman: "wāli", ipa: "/ʋɑːliː/", gloss: "with / infused with", role: "POSTP.F", etymology: "Guj" },
  { script: "تو", roman: "to", ipa: "/t̪oː/", gloss: "then / so", role: "CONJ", etymology: "Guj" },
  { script: "کہ", roman: "ke", ipa: "/keː/", gloss: "that / or", role: "COMP", etymology: "Farsi 1400s–1750s" },
  { script: "کے", roman: "ke", ipa: "/keː/", gloss: "or / that", role: "CONJ", etymology: "Guj" },
  { script: "یا", roman: "yā", ipa: "/jɑː/", gloss: "O / my (voc.)", role: "VOC", etymology: "Classical/Shared Ar" },
  { script: "بھی", roman: "bhi", ipa: "/bʰiː/", gloss: "also / too", role: "ADV", etymology: "Guj" },
  { script: "سب", roman: "sab", ipa: "/səb/", gloss: "all / everything", role: "PRON", etymology: "Guj" },
  { script: "پورا", roman: "pūrā", ipa: "/puːɾɑː/", gloss: "all / complete", role: "ADJ.PL", etymology: "Guj" },
  { script: "اچھا", roman: "achhā", ipa: "/ətʃʰɑː/", gloss: "by the way / good", role: "INTERJ", etymology: "Guj" },
  { script: "ہاں", roman: "hã", ipa: "/hɑ̃ː/", gloss: "yes", role: "INTERJ", etymology: "Guj" },
  { script: "نہایت", roman: "nihāyat", ipa: "/nɪhɑːjət̪/", gloss: "extremely / very", role: "ADV", etymology: "Farsi 1400s–1750s" },
  { script: "کل", roman: "kull", ipa: "/kʊll/", gloss: "all / entirety", role: "PRON", etymology: "Classical/Shared Ar" },
  { script: "کیم", roman: "kem", ipa: "/keːm/", gloss: "how?", role: "INTERR", etymology: "Guj" },
  { script: "کیاں", roman: "kyã", ipa: "/kjɑ̃ː/", gloss: "where?", role: "INTERR", etymology: "Guj" },
  { script: "کون", roman: "kon", ipa: "/koːn/", gloss: "who?", role: "INTERR", etymology: "Guj" },
  { script: "حبیبی", roman: "habībi", ipa: "/həbiːbiː/", gloss: "my dear", role: "N.VOC", etymology: "Yemeni Ar 1500s–1720s", lemma: "ḥabīb" },
  { script: "وقت", roman: "wagt", ipa: "/ʋəgt̪/", gloss: "time (Bazaar)", role: "N", etymology: "Classical/Shared Ar", lemma: "waqt" },

  // Copulas & inflected verbs
  { script: "چھوں", roman: "chhũ", ipa: "/tʃʰũː/", gloss: "am", role: "COP.1SG", etymology: "Guj", lemma: "hovu" },
  { script: "چھے", roman: "chhe", ipa: "/tʃʰeː/", gloss: "is / are", role: "COP.PRS", etymology: "Guj", lemma: "hovu" },
  { script: "چھو", roman: "chho", ipa: "/tʃʰoː/", gloss: "are (2pl.)", role: "COP.2PL", etymology: "Guj", lemma: "hovu" },
  { script: "اتو", roman: "uto", ipa: "/ʊt̪oː/", gloss: "was (m.sg.)", role: "COP.PST.M", etymology: "Guj", lemma: "hovu" },
  { script: "اتی", roman: "uti", ipa: "/ʊt̪iː/", gloss: "was (f.sg.)", role: "COP.PST.F", etymology: "Guj", lemma: "hovu" },
  { script: "اتا", roman: "utā", ipa: "/ʊt̪ɑː/", gloss: "were (pl.)", role: "COP.PST.PL", etymology: "Guj", lemma: "hovu" },
  { script: "اٹھی", roman: "uthi", ipa: "/ʊtʰiː/", gloss: "was / woke up (f.)", role: "PST.F.SG", etymology: "Guj", lemma: "uṭhvu" },
  { script: "ہتو", roman: "hato", ipa: "/hət̪oː/", gloss: "was (Adabi m.)", role: "COP.PST.M", etymology: "Guj", lemma: "hovu" },
  { script: "ہتی", roman: "hati", ipa: "/hət̪iː/", gloss: "was (Adabi f.)", role: "COP.PST.F", etymology: "Guj", lemma: "hovu" },
  { script: "ہتا", roman: "hatā", ipa: "/hət̪ɑː/", gloss: "were (Adabi pl.)", role: "COP.PST.PL", etymology: "Guj", lemma: "hovu" },
  { script: "ہشے", roman: "haše", ipa: "/həʃeː/", gloss: "will be / must be", role: "V.FUT.3SG", etymology: "Guj", lemma: "hovu" },
  { script: "ہوشے", roman: "hoše", ipa: "/hoːʃeː/", gloss: "will be / must be", role: "V.FUT.3SG", etymology: "Guj", lemma: "hovu" },
  { script: "گیو", roman: "gayo", ipa: "/gəjoː/", gloss: "went (m.sg.)", role: "V.PST.M.SG", etymology: "Guj", lemma: "jāvu" },
  { script: "گئی", roman: "gai", ipa: "/gəiː/", gloss: "went (f.sg.)", role: "V.PST.F.SG", etymology: "Guj", lemma: "jāvu" },
  { script: "گیا", roman: "gayā", ipa: "/gəjɑː/", gloss: "went (pl.)", role: "V.PST.PL", etymology: "Guj", lemma: "jāvu" },
  { script: "آیو", roman: "āyo", ipa: "/ɑːjoː/", gloss: "came (m.sg.)", role: "V.PST.M.SG", etymology: "Guj", lemma: "āvu" },
  { script: "آیا", roman: "āyā", ipa: "/ɑːjɑː/", gloss: "came (pl.)", role: "V.PST.PL", etymology: "Guj", lemma: "āvu" },
  { script: "آوو", roman: "āvo", ipa: "/ɑːʋoː/", gloss: "came / come", role: "V.PST/IMP", etymology: "Guj", lemma: "āvu" },
  { script: "رما", roman: "ramā", ipa: "/ɾəmɑː/", gloss: "played (pl.)", role: "V.PST.PL", etymology: "Guj", lemma: "ramvu" },
  { script: "مارو", roman: "māru", ipa: "/mɑːɾʊ/", gloss: "hit (default)", role: "V.PST.N", etymology: "Guj", lemma: "mārvu" },
  { script: "راکھا", roman: "rākhā", ipa: "/ɾɑːkʰɑː/", gloss: "kept (pl.)", role: "V.PST.PL", etymology: "Guj", lemma: "rākhvu" },
  { script: "راکھو", roman: "rākho", ipa: "/ɾɑːkʰoː/", gloss: "keep / sit (pol.)", role: "V.IMP.PL", etymology: "Guj", lemma: "rākhvu" },
  { script: "دیدھو", roman: "dīdhu", ipa: "/d̪iːd̪ʰʊ/", gloss: "gave", role: "V.PST.N", etymology: "Guj", lemma: "devu" },
  { script: "دیوا", roman: "devā", ipa: "/d̪eːʋɑː/", gloss: "to give", role: "INF.OBL", etymology: "Guj", lemma: "devu" },
  { script: "لیدھو", roman: "līdhu", ipa: "/liːd̪ʰʊ/", gloss: "took (comp.)", role: "V.VEC.PST", etymology: "Guj", lemma: "levu" },
  { script: "لئی", roman: "lai", ipa: "/ləiː/", gloss: "having taken", role: "V.STEM", etymology: "Guj", lemma: "levu" },
  { script: "جویو", roman: "joyu", ipa: "/dʒoːjʊ/", gloss: "saw", role: "V.PST.N", etymology: "Guj", lemma: "jovu" },
  { script: "پیرا", roman: "perā", ipa: "/peːɾɑː/", gloss: "wore (pl.)", role: "V.PST.PL", etymology: "Guj", lemma: "pervu" },
  { script: "نکلا", roman: "niklā", ipa: "/nɪklɑː/", gloss: "left (pl.)", role: "V.PST.PL", etymology: "Guj", lemma: "nikalvu" },
  { script: "نکلوا", roman: "nikalvā", ipa: "/nɪkəlʋɑː/", gloss: "to leave", role: "INF.OBL", etymology: "Guj", lemma: "nikalvu" },
  { script: "مانگتی", roman: "māngti", ipa: "/mɑːŋgt̪iː/", gloss: "wanting (f.)", role: "PTCP.F.SG", etymology: "Guj", lemma: "māngvu" },
  { script: "ہسوا", roman: "hasvā", ipa: "/həsʋɑː/", gloss: "to laugh", role: "INF.OBL", etymology: "Guj", lemma: "hasvu" },
  { script: "لاگا", roman: "lāgā", ipa: "/lɑːgɑː/", gloss: "began (pl.)", role: "V.INCEP.PL", etymology: "Guj", lemma: "lāgvu" },
  { script: "لاگو", roman: "lāgo", ipa: "/lɑːgoː/", gloss: "took / felt", role: "V.PST.M.SG", etymology: "Guj", lemma: "lāgvu" },
  { script: "سوی", roman: "swi", ipa: "/sʋiː/", gloss: "having slept", role: "V.CP", etymology: "Guj", lemma: "suvu" },
  { script: "بیسو", roman: "beso", ipa: "/beːsoː/", gloss: "sit!", role: "V.IMP", etymology: "Guj", lemma: "besvu" },
  { script: "بولو", roman: "bolo", ipa: "/boːloː/", gloss: "speak!", role: "V.IMP", etymology: "Guj", lemma: "bolvu" },
  { script: "کرشو", roman: "karšu", ipa: "/kəɾʃʊ/", gloss: "we will do", role: "V.FUT.1PL", etymology: "Guj", lemma: "karvu" },
  { script: "کرو", roman: "karo", ipa: "/kəɾoː/", gloss: "do!", role: "V.IMP", etymology: "Guj", lemma: "karvu" },
  { script: "کروا", roman: "karvā", ipa: "/kəɾʋɑː/", gloss: "to do", role: "INF.OBL", etymology: "Guj", lemma: "karvu" },
  { script: "لاووں", roman: "lāvũ", ipa: "/lɑːʋũː/", gloss: "I bring", role: "V.1SG", etymology: "Guj", lemma: "lāvu" },
  { script: "لاوا", roman: "lāvā", ipa: "/lɑːʋɑː/", gloss: "brought (non-erg.)", role: "V.PST.PL", etymology: "Guj", lemma: "lāvu" },
  { script: "تھایو", roman: "thāyo", ipa: "/t̪ʰɑːjoː/", gloss: "happened", role: "V.PST.M.SG", etymology: "Guj", lemma: "thāvu" },
  { script: "تھایا", roman: "thāyā", ipa: "/t̪ʰɑːjɑː/", gloss: "became / happened", role: "V.PST.PL", etymology: "Guj", lemma: "thāvu" },
  { script: "بھریلو", roman: "bharelo", ipa: "/bʰəɾeːloː/", gloss: "loaded / filled", role: "PTCP.M.SG", etymology: "Guj" },
  { script: "تھاکی", roman: "thāki", ipa: "/t̪ʰɑːkiː/", gloss: "having tired", role: "V.CP", etymology: "Guj" },
  { script: "گنی", roman: "gani", ipa: "/gəniː/", gloss: "having counted", role: "V.CP", etymology: "Guj", lemma: "ganvu" },
  { script: "پی", roman: "pi", ipa: "/piː/", gloss: "having drunk", role: "V.CP", etymology: "Guj", lemma: "pīvu" },
  { script: "روانہ", roman: "rawāna", ipa: "/ɾəʋɑːnə/", gloss: "departed / set off", role: "ADJ", etymology: "Farsi 1400s–1750s", lemma: "rawāna thāvu" },
  { script: "تشریف", roman: "tašrīf", ipa: "/t̪əʃɾiːf/", gloss: "honor / presence", role: "N", etymology: "Farsi 1400s–1750s", lemma: "tašrīf rākhvu" },
  { script: "واجے", roman: "vāje", ipa: "/ʋɑːdʒeː/", gloss: "o'clock", role: "ADV.TIME", etymology: "Guj" },
  { script: "نوا", roman: "navā", ipa: "/nəʋɑː/", gloss: "new (pl.)", role: "ADJ.PL", etymology: "Guj", lemma: "navo" },
  { script: "کمرا", roman: "kamrā", ipa: "/kəmɾɑː/", gloss: "room (obl.)", role: "N.OBL", etymology: "Port 1510s–1600s", lemma: "kamro" },
  { script: "ٹھیک", roman: "ṭhīk", ipa: "/tʰiːk/", gloss: "fine / okay", role: "ADJ", etymology: "Guj" },
  { script: "خدا", roman: "xudā", ipa: "/xʊd̪ɑː/", gloss: "God", role: "N", etymology: "Farsi 1400s–1750s" },
  { script: "حافظ", roman: "ḥāfiz", ipa: "/hɑːfɪz/", gloss: "protector", role: "N", etymology: "Classical/Shared Ar" },
  { script: "استراحہ", roman: "istirāḥa", ipa: "/ɪst̪ɪɾɑːhə/", gloss: "rest / respite", role: "N", etymology: "Yemeni Ar 1500s–1720s", lemma: "istirāḥa karvu" },
];

const SCRIPT_TO_MORPH = new Map<string, MorphEntry>();
const ROMAN_TO_MORPH = new Map<string, MorphEntry>();
for (const m of MORPH_TABLE) {
  if (!SCRIPT_TO_MORPH.has(m.script)) SCRIPT_TO_MORPH.set(m.script, m);
  const rk = stripDiacritics(m.roman.toLowerCase());
  if (!ROMAN_TO_MORPH.has(rk)) ROMAN_TO_MORPH.set(rk, m);
}

const SCRIPT_TO_ENTRY = new Map<string, LexiconEntry>();
const ROMAN_TO_ENTRY = new Map<string, LexiconEntry>();
for (const e of lexicon.entries) {
  if (!SCRIPT_TO_ENTRY.has(e.script)) SCRIPT_TO_ENTRY.set(e.script, e);
  ROMAN_TO_ENTRY.set(stripDiacritics(e.romanization.toLowerCase()), e);
}

// Direct English function/grammar word map so copulas, pronouns & interrogatives
// NEVER accidentally match inside unrelated noun glosses.
const ENGLISH_GRAMMAR_MAP: Record<string, WordBreakdownToken> = {
  i: { surface_script: "ہوں", romanization: "hũ", ipa: "/hũː/", gloss: "I", grammar_role: "1SG", etymology: "Guj" },
  me: { surface_script: "منے", romanization: "mane", ipa: "/məneː/", gloss: "me / to me", grammar_role: "1SG.DAT/ACC", etymology: "Guj" },
  my: { surface_script: "مارا", romanization: "mārā", ipa: "/mɑːɾɑː/", gloss: "my", grammar_role: "1SG.POSS", etymology: "Guj" },
  you: { surface_script: "تو", romanization: "tu", ipa: "/t̪uː/", gloss: "you", grammar_role: "2SG", etymology: "Guj" },
  your: { surface_script: "تارو", romanization: "tāro", ipa: "/t̪ɑːɾoː/", gloss: "your", grammar_role: "2SG.POSS", etymology: "Guj" },
  we: { surface_script: "امے", romanization: "ame", ipa: "/əmeː/", gloss: "we (excl.)", grammar_role: "1PL.EXCL", etymology: "Guj" },
  he: { surface_script: "او", romanization: "u", ipa: "/uː/", gloss: "he", grammar_role: "3SG.M", etymology: "Guj" },
  she: { surface_script: "اے", romanization: "e", ipa: "/eː/", gloss: "she", grammar_role: "3SG.F", etymology: "Guj" },
  they: { surface_script: "اے لوکوں", romanization: "e lokon", ipa: "/eː loːkõː/", gloss: "they", grammar_role: "3PL", etymology: "Guj" },
  this: { surface_script: "اَے", romanization: "ai", ipa: "/əi/", gloss: "this", grammar_role: "DEM.PROX", etymology: "Guj" },
  that: { surface_script: "اے", romanization: "e", ipa: "/eː/", gloss: "that", grammar_role: "DEM.DIST", etymology: "Guj" },
  am: { surface_script: "چھوں", romanization: "chhũ", ipa: "/tʃʰũː/", gloss: "am", grammar_role: "COP.1SG", etymology: "Guj" },
  is: { surface_script: "چھے", romanization: "chhe", ipa: "/tʃʰeː/", gloss: "is", grammar_role: "COP.PRS", etymology: "Guj" },
  are: { surface_script: "چھے", romanization: "chhe", ipa: "/tʃʰeː/", gloss: "are", grammar_role: "COP.PRS", etymology: "Guj" },
  was: { surface_script: "اتو", romanization: "uto", ipa: "/ʊt̪oː/", gloss: "was", grammar_role: "COP.PST", etymology: "Guj" },
  were: { surface_script: "اتا", romanization: "utā", ipa: "/ʊt̪ɑː/", gloss: "were", grammar_role: "COP.PST.PL", etymology: "Guj" },
  how: { surface_script: "کیم", romanization: "kem", ipa: "/keːm/", gloss: "how", grammar_role: "INTERR", etymology: "Guj" },
  what: { surface_script: "شو", romanization: "šū", ipa: "/ʃuː/", gloss: "what", grammar_role: "INTERR", etymology: "Levantine Ar 1500s–1750s" },
  where: { surface_script: "کیاں", romanization: "kyã", ipa: "/kjɑ̃ː/", gloss: "where", grammar_role: "INTERR", etymology: "Guj" },
  who: { surface_script: "کون", romanization: "kon", ipa: "/koːn/", gloss: "who", grammar_role: "INTERR", etymology: "Guj" },
  when: { surface_script: "جیوار", romanization: "jevār", ipa: "/dʒeːʋɑːɾ/", gloss: "when", grammar_role: "CONJ", etymology: "Guj" },
  in: { surface_script: "ماں", romanization: "mã", ipa: "/mɑ̃ː/", gloss: "in", grammar_role: "LOC", etymology: "Guj" },
  from: { surface_script: "تھی", romanization: "thi", ipa: "/t̪ʰiː/", gloss: "from", grammar_role: "ABL", etymology: "Guj" },
  on: { surface_script: "پر", romanization: "par", ipa: "/pəɾ/", gloss: "on / at", grammar_role: "SUP", etymology: "Guj" },
  at: { surface_script: "پر", romanization: "par", ipa: "/pəɾ/", gloss: "at", grammar_role: "SUP", etymology: "Guj" },
  with: { surface_script: "ساتھے", romanization: "sāthe", ipa: "/sɑːt̪ʰeː/", gloss: "with", grammar_role: "COM", etymology: "Guj" },
  for: { surface_script: "واسطے", romanization: "wāste", ipa: "/ʋɑːst̪eː/", gloss: "for", grammar_role: "BEN", etymology: "Farsi 1400s–1750s" },
  and: { surface_script: "نے", romanization: "ne", ipa: "/neː/", gloss: "and", grammar_role: "CONJ", etymology: "Guj" },
  but: { surface_script: "مگر", romanization: "magar", ipa: "/məgəɾ/", gloss: "but", grammar_role: "CONJ", etymology: "Farsi 1400s–1750s" },
  if: { surface_script: "اگر", romanization: "agar", ipa: "/əgəɾ/", gloss: "if", grammar_role: "CONJ", etymology: "Farsi 1400s–1750s" },
  not: { surface_script: "نہی", romanization: "nahi", ipa: "/nəhiː/", gloss: "not", grammar_role: "NEG", etymology: "Guj" },
  no: { surface_script: "نہی", romanization: "nahi", ipa: "/nəhiː/", gloss: "no", grammar_role: "NEG", etymology: "Guj" },
  yes: { surface_script: "ایوہ", romanization: "ēwah", ipa: "/eːʋəh/", gloss: "yes", grammar_role: "INTERJ", etymology: "Yemeni Ar 1500s–1720s" },
  very: { surface_script: "بو", romanization: "bo", ipa: "/boː/", gloss: "very", grammar_role: "ADV", etymology: "Guj" },
  here: { surface_script: "ایاں", romanization: "aiyã", ipa: "/əijɑ̃ː/", gloss: "here", grammar_role: "ADV", etymology: "Guj" },
  there: { surface_script: "تاں", romanization: "tã", ipa: "/t̪ɑ̃ː/", gloss: "there", grammar_role: "ADV", etymology: "Guj" },
  all: { surface_script: "سو", romanization: "so", ipa: "/soː/", gloss: "all", grammar_role: "PRON", etymology: "Guj" },
  today: { surface_script: "آجے", romanization: "āje", ipa: "/ɑːdʒeː/", gloss: "today", grammar_role: "ADV", etymology: "Guj" },
  tomorrow: { surface_script: "کالے", romanization: "kāle", ipa: "/kɑːleː/", gloss: "tomorrow", grammar_role: "ADV", etymology: "Guj" },
  yesterday: { surface_script: "کالے", romanization: "kāle", ipa: "/kɑːleː/", gloss: "yesterday", grammar_role: "ADV", etymology: "Guj" },
  hello: { surface_script: "السلام علیکم", romanization: "Assalām-u-alaikum", ipa: "/əssəlɑːmʊ ələikʊm/", gloss: "hello / peace", grammar_role: "INTERJ", etymology: "Classical/Shared Ar" },
  hi: { surface_script: "السلام علیکم", romanization: "Assalām-u-alaikum", ipa: "/əssəlɑːmʊ ələikʊm/", gloss: "hi / peace", grammar_role: "INTERJ", etymology: "Classical/Shared Ar" },
  hey: { surface_script: "السلام علیکم", romanization: "Assalām-u-alaikum", ipa: "/əssəlɑːmʊ ələikʊm/", gloss: "hey / peace", grammar_role: "INTERJ", etymology: "Classical/Shared Ar" },
  goodbye: { surface_script: "خدا حافظ", romanization: "Xudā ḥāfiz", ipa: "/xʊd̪ɑː hɑːfɪz/", gloss: "goodbye", grammar_role: "INTERJ", etymology: "Farsi 1400s–1750s" },
  bye: { surface_script: "خدا حافظ", romanization: "Xudā ḥāfiz", ipa: "/xʊd̪ɑː hɑːfɪz/", gloss: "bye", grammar_role: "INTERJ", etymology: "Farsi 1400s–1750s" },
  thanks: { surface_script: "شکراً", romanization: "Šukran", ipa: "/ʃʊkɾən/", gloss: "thanks", grammar_role: "INTERJ", etymology: "Classical/Shared Ar" },
};

interface PhrasePair {
  en: string;
  aliases?: string[];
  script: string;
  roman: string;
  adabiScript?: string;
  adabiRoman?: string;
  note: string;
}

const BUILTIN_PHRASES: PhrasePair[] = [
  {
    en: "how are you man",
    aliases: ["how are you buddy", "how are you brother", "how are you my man"],
    script: "تو کیم چھے یا زلمے؟",
    roman: "Tu kem chhe yā zalame?",
    adabiScript: "آپ نو مزاج کیم چھے، یا اخی؟",
    adabiRoman: "Āp no mizāj kem chhe, yā axi?",
    note: "Colloquial Bazaar greeting: Gujarati tu kem chhe ('how are you?') + Ottoman-Levantine vocative yā zalame ('man / buddy'). Bazaar Basra-flavored variant: تو شلون چھے یا زلمے؟ (Tu šlon chhe yā zalame?). Adabi uses polite Āp no mizāj kem chhe, yā axi?",
  },
  {
    en: "how are you",
    aliases: ["how are you doing"],
    script: "تو کیم چھے؟",
    roman: "Tu kem chhe?",
    adabiScript: "آپ نو مزاج کیم چھے؟",
    adabiRoman: "Āp no mizāj kem chhe?",
    note: "Everyday Randeri Gujarati tu kem chhe? (Bazaar) vs. polite Persianate Āp no mizāj kem chhe? (Adabi).",
  },
  {
    en: "whats up",
    aliases: ["what is up", "whats new", "what is new"],
    script: "شکو ماکو؟",
    roman: "Šaku māku?",
    adabiScript: "شو خبر چھے؟",
    adabiRoman: "Šū xabar chhe?",
    note: "Classic Ottoman-Basra colloquial greeting šaku māku? ('what's up / what's new?'), common in Rander Bazaar speech.",
  },
  {
    en: "thank you",
    aliases: ["thanks", "thank you very much"],
    script: "شکراً۔",
    roman: "Šukran.",
    adabiScript: "بو شکراً یا اخی۔",
    adabiRoman: "Bo šukran yā axi.",
    note: "Pan-Arabic šukran used across both Bazaar and Adabi registers.",
  },
  {
    en: "i am fine",
    aliases: ["im fine", "i am good", "im good", "all good", "everything is fine"],
    script: "ہوں تمام چھوں۔",
    roman: "Hũ tamām chhũ.",
    adabiScript: "ہوں ٹھیک چھوں۔",
    adabiRoman: "Hũ ṭhīk chhũ.",
    note: "Yemeni tamām ('fine, all good') or Gujarati ṭhīk inside the 1sg copula frame hũ ... chhũ.",
  },
  {
    en: "hello",
    aliases: ["hi", "peace be upon you", "greetings"],
    script: "السلام علیکم!",
    roman: "Assalām-u-alaikum!",
    adabiScript: "السلام علیکم یا اخی!",
    adabiRoman: "Assalām-u-alaikum yā axi!",
    note: "Standard Islamic greeting in Rander, often followed by yā axi or šaku māku.",
  },
  {
    en: "goodbye",
    aliases: ["bye", "see you later"],
    script: "خدا حافظ۔",
    roman: "Xudā ḥāfiz.",
    note: "Traditional Persianate farewell used across Gujarat and Rander.",
  },
  {
    en: "no problem",
    aliases: ["no worries", "dont worry", "do not worry"],
    script: "ما بیش فکر!",
    roman: "Mā bīš fikr!",
    note: "Yemeni existential negator mā bīš ('there is none') + shared Arabic fikr ('worry').",
  },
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
    en: "they left home at seven oclock",
    aliases: ["they left home at seven o'clock"],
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
    en: "you sit here tomorrow and dont say anything",
    aliases: ["you sit here tomorrow and don't say anything"],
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
    en: "she wanted to leave home at six oclock",
    aliases: ["she wanted to leave home at six o'clock"],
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
    adabiScript: "السلام علیکم یا اخی! آپ نو مزاج کیم چھے؟",
    adabiRoman: "Assalām-u-alaikum yā axi! Āp no mizāj kem chhe?",
    note: "Classic Rander greeting combining pan-Islamic salām, Yemeni yā axi, and Ottoman-Basra šaku māku.",
  },
  {
    en: "come on lets drink coffee and chat",
    aliases: ["come on let's drink coffee and chat"],
    script: "یلا، قہوہ پی نے حکی کرشو!",
    roman: "Yallā, gahwa pi ne ḥakī karšu!",
    adabiScript: "یلا، قہوہ پی نے گفتگو کرشو!",
    adabiRoman: "Yallā, qahwa pi ne guftagū karšu!",
    note: "Yemeni yallā + Mocha gahwa + Gujarati conjunctive pi ne + Ottoman-Levantine ḥakī karšu.",
  },
];

function normalizeEn(s: string): string {
  return stripDiacritics(s.toLowerCase())
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findStrictLexiconMatch(word: string): LexiconEntry | undefined {
  const w = word.toLowerCase();
  const wordBoundaryRe = new RegExp(`\\b${escapeRegex(w)}\\b`, "i");
  const stripParens = (m: string) => m.replace(/\([^)]*\)/g, "").trim();

  for (const e of lexicon.entries) {
    const clean = stripParens(e.meaning).toLowerCase();
    if (clean === w || clean === `to ${w}`) return e;
  }
  for (const e of lexicon.entries) {
    const segments = stripParens(e.meaning)
      .toLowerCase()
      .split(/[,;/]/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (segments.includes(w) || segments.includes(`to ${w}`)) return e;
  }
  for (const e of lexicon.entries) {
    // Do not map bare English "none" (e.g. in "none other than") to Yemeni mā bīš ("no problem / there is none")
    if (w === "none" && e.romanization === "mā bīš") continue;
    const segments = stripParens(e.meaning)
      .toLowerCase()
      .split(/[,;/]/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const seg of segments) {
      if (seg.split(/\s+/).length <= 3 && wordBoundaryRe.test(seg)) {
        return e;
      }
    }
  }
  return undefined;
}

for (const c of calibration) {
  BUILTIN_PHRASES.push({
    en: normalizeEn(c.baseline),
    script: c.script,
    roman: c.romanization,
    note: c.note,
  });
}
for (const t of showcase.dialogue.turns) {
  BUILTIN_PHRASES.push({
    en: normalizeEn(t.english),
    script: t.script,
    roman: t.romanization,
    note: `Dialogue 7.1 (${t.speaker}, c. 1700–1720 Rander Bazaar register).`,
  });
}

/**
 * Synchronized tokenizer for Perso-Arabic script and Romanized Zaban-i-Bohra:
 * - Preserves fixed multi-word greetings/phrases as atomic chunks so Arabic & Roman align 1:1.
 * - Splits hyphenated postpositional clitics (-thi, -mã, -par, -no/-ni/-nu/-nā, -wāli)
 *   so Romanized `bait-thi` / `Muxā-thi` aligns cleanly with `بیت` + `تھی` / `مخا` + `تھی`.
 */
function tokenizeScript(text: string): string[] {
  if (!text.trim()) return [];
  const protectedText = text
    .replace(/وعلیکم\s+السلام/g, "وعلیکم_السلام")
    .replace(/السلام\s+علیکم/g, "السلام_علیکم")
    .replace(/ما\s+بیش/g, "ما_بیش")
    .replace(/شکو\s+ماکو/g, "شکو_ماکو")
    .replace(/[۔؟!،.,;:—–]/g, " ");

  return protectedText
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/_/g, " "));
}

function tokenizeRoman(text: string): string[] {
  if (!text.trim()) return [];
  const protectedText = text
    .replace(/Wa-alaikum-us-salām/gi, "Wa-alaikum-us-salām")
    .replace(/Assalām-u-alaikum/gi, "Assalām-u-alaikum")
    .replace(/\bmā\s+bīš\b/gi, "mā_bīš")
    .replace(/\bšaku\s+māku\b/gi, "šaku_māku")
    // Split hyphenated clitics/postpositions into separate aligned tokens
    .replace(/-(thi|mã|par|no|ni|nu|nā|wāli)\b/gi, " $1")
    .replace(/[.,!?;:—–]/g, " ");

  return protectedText
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/_/g, " "));
}

const DEMONSTRATIVE_FOLLOWERS = new Set([
  "لوکوں", "لوکو", "آدمی", "مرد", "زلمے", "سمبوق", "حلبی", "تاجر", "بوم", "دکان",
]);
const ERGATIVE_PREDECESSORS = new Set([
  "لوکوں", "لوکو", "آدمی", "مرد", "زلمے", "تاجر", "آپ",
]);
const TIME_PREDECESSORS = new Set(["سات", "چھ", "ساعہ"]);

export function buildWordBreakdown(
  scriptText: string,
  romanText: string
): WordBreakdownToken[] {
  const sTokens = tokenizeScript(scriptText);
  const rTokens = tokenizeRoman(romanText);

  const aligned = sTokens.length > 0 && sTokens.length === rTokens.length;
  const primaryIsScript = sTokens.length > 0;
  const count = aligned
    ? sTokens.length
    : primaryIsScript
    ? sTokens.length
    : rTokens.length;

  const result: WordBreakdownToken[] = [];

  for (let i = 0; i < count; i++) {
    const rawS = primaryIsScript ? sTokens[i] || "" : "";
    const rawR = aligned ? rTokens[i] || "" : !primaryIsScript ? rTokens[i] || "" : "";

    // Contextual handling of bare `اے` / `e` (never confused with proximal `اَے` / `ai`)
    if (rawS === "اے" || (!primaryIsScript && rawR.toLowerCase() === "e")) {
      const prevS = i > 0 ? sTokens[i - 1] : "";
      const nextS = i + 1 < sTokens.length ? sTokens[i + 1] : "";
      const prevR = i > 0 ? stripDiacritics((rTokens[i - 1] || "").toLowerCase()) : "";
      const nextR = i + 1 < rTokens.length ? stripDiacritics((rTokens[i + 1] || "").toLowerCase()) : "";

      if (TIME_PREDECESSORS.has(prevS) || ["sat", "chha", "saa"].includes(prevR)) {
        result.push({
          surface_script: "اے",
          romanization: "e",
          ipa: "/eː/",
          gloss: "at (time)",
          grammar_role: "LOC.TIME",
          etymology: "Guj",
        });
        continue;
      }
      if (
        ERGATIVE_PREDECESSORS.has(prevS) ||
        ["lokon", "loko", "admi", "mard", "zalame", "tajir", "ap"].includes(prevR)
      ) {
        result.push({
          surface_script: "اے",
          romanization: "e",
          ipa: "/eː/",
          gloss: "ergative marker",
          grammar_role: "ERG",
          etymology: "Guj",
        });
        continue;
      }
      if (
        DEMONSTRATIVE_FOLLOWERS.has(nextS) ||
        ["lokon", "loko", "admi", "mard", "zalame", "sambug", "halabi", "tajir", "bum"].includes(nextR)
      ) {
        result.push({
          surface_script: "اے",
          romanization: rawR || "e",
          ipa: "/eː/",
          gloss: "that / those",
          grammar_role: "DEM",
          etymology: "Guj",
        });
        continue;
      }
      result.push({
        surface_script: "اے",
        romanization: rawR || "e",
        ipa: "/eː/",
        gloss: "he / she",
        grammar_role: "3SG",
        etymology: "Guj",
      });
      continue;
    }

    // Strict lookup: if script is present, match script ONLY (never fall back to a shifted Roman index!)
    const entry = primaryIsScript
      ? SCRIPT_TO_ENTRY.get(rawS)
      : ROMAN_TO_ENTRY.get(stripDiacritics(rawR.toLowerCase()));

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

    const morph = primaryIsScript
      ? SCRIPT_TO_MORPH.get(rawS)
      : ROMAN_TO_MORPH.get(stripDiacritics(rawR.toLowerCase()));

    if (morph) {
      result.push({
        surface_script: rawS || morph.script,
        romanization: rawR || morph.roman,
        ipa: morph.ipa,
        gloss: morph.gloss,
        grammar_role: morph.role,
        etymology: morph.etymology,
        lemma: morph.lemma,
      });
      continue;
    }

    // If aligned, try the paired Roman token ONLY because counts match 1:1
    if (aligned && rawR) {
      const normR = stripDiacritics(rawR.toLowerCase());
      const pairedLex = ROMAN_TO_ENTRY.get(normR);
      if (pairedLex) {
        result.push({
          surface_script: rawS,
          romanization: rawR,
          ipa: pairedLex.ipa,
          gloss: pairedLex.meaning.split(",")[0].trim(),
          grammar_role: pairedLex.pos.toUpperCase().replace(".", ""),
          etymology: pairedLex.etymology,
          lemma: pairedLex.romanization,
          pos: pairedLex.pos,
          register: pairedLex.register,
          origin_note: pairedLex.origin_note,
        });
        continue;
      }
      const pairedMorph = ROMAN_TO_MORPH.get(normR);
      if (pairedMorph) {
        result.push({
          surface_script: rawS,
          romanization: rawR,
          ipa: pairedMorph.ipa,
          gloss: pairedMorph.gloss,
          grammar_role: pairedMorph.role,
          etymology: pairedMorph.etymology,
          lemma: pairedMorph.lemma,
        });
        continue;
      }
    }

    result.push({
      surface_script: rawS || rawR,
      romanization: rawR || rawS,
      ipa: `/${stripDiacritics((rawR || rawS).toLowerCase()) || "…"}/`,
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
  register: TranslationRegister,
  fallbackReason?: string
): TranslationResponse {
  const trimmed = input.trim();
  const normInput = normalizeEn(trimmed);

  if (direction === "bohri-to-en") {
    const dym = checkBohriInput(trimmed);
    const workingText = dym.hasIssues ? dym.correctedText : trimmed;
    const normWorking = normalizeEn(workingText);

    for (const p of BUILTIN_PHRASES) {
      const pScriptNorm = p.script.replace(/[۔؟!،.,;:—–]/g, "").trim();
      const pRomanNorm = normalizeEn(p.roman);
      const pAdabiScriptNorm = p.adabiScript
        ? p.adabiScript.replace(/[۔؟!،.,;:—–]/g, "").trim()
        : "";
      const pAdabiRomanNorm = p.adabiRoman ? normalizeEn(p.adabiRoman) : "";

      const matchedBazaar =
        workingText.replace(/[۔؟!،.,;:—–]/g, "").trim() === pScriptNorm ||
        normWorking === pRomanNorm;
      const matchedAdabi =
        Boolean(pAdabiScriptNorm) &&
        (workingText.replace(/[۔؟!،.,;:—–]/g, "").trim() === pAdabiScriptNorm ||
          normWorking === pAdabiRomanNorm);

      if (matchedBazaar || matchedAdabi) {
        const useScript = matchedAdabi && p.adabiScript ? p.adabiScript : p.script;
        const useRoman = matchedAdabi && p.adabiRoman ? p.adabiRoman : p.roman;
        const breakdown = buildWordBreakdown(useScript, useRoman);
        return {
          translation_script: useScript,
          translation_roman: useRoman,
          translation_english:
            p.en.charAt(0).toUpperCase() + p.en.slice(1) + ".",
          ipa: `/${breakdown.map((b) => b.ipa.replace(/^\/|\/$/g, "")).join(" ")}/`,
          register_used: matchedAdabi ? "Adabi" : register,
          alt_register:
            p.adabiScript && p.adabiRoman
              ? {
                  register: matchedAdabi ? "Bazaar" : "Adabi",
                  script: matchedAdabi ? p.script : p.adabiScript,
                  roman: matchedAdabi ? p.roman : p.adabiRoman,
                }
              : undefined,
          did_you_mean: dym.hasIssues ? dym : null,
          word_breakdown: breakdown,
          grammar_note: p.note,
          engine: "offline-dictionary",
          fallback_reason: fallbackReason,
        };
      }
    }

    const isArabic = /[\u0600-\u06FF]/.test(workingText);
    const breakdown = buildWordBreakdown(
      isArabic ? workingText : "",
      isArabic ? "" : workingText
    );
    const englishGloss = breakdown.map((t) => t.gloss).join(" ");
    const isMissingKey =
      !fallbackReason || /GEMINI_API_KEY/i.test(fallbackReason);
    return {
      translation_script: breakdown.map((t) => t.surface_script).join(" "),
      translation_roman: breakdown.map((t) => t.romanization).join(" "),
      translation_english: englishGloss,
      ipa: `/${breakdown.map((b) => b.ipa.replace(/^\/|\/$/g, "")).join(" ")}/`,
      register_used: register,
      did_you_mean: dym.hasIssues ? dym : null,
      word_breakdown: breakdown,
      grammar_note: isMissingKey
        ? `Offline Dictionary Mode: word-by-word lookup across all ${lexicon.stats.total} lexicon entries and Randeri Gujarati grammar particles. Configure GEMINI_API_KEY for full open-ended AI translation.`
        : "AI model temporarily busy — showing offline dictionary lookup. Try again in a moment for full SOV AI translation.",
      engine: "offline-dictionary",
      fallback_reason: fallbackReason,
    };
  }

  // English -> Bohri: 1. Exact phrase bank match (including aliases)
  for (const p of BUILTIN_PHRASES) {
    const candidates = [normalizeEn(p.en), ...(p.aliases || []).map(normalizeEn)];
    if (candidates.includes(normInput)) {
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
        fallback_reason: fallbackReason,
      };
    }
  }

  // English -> Bohri: 2. Strict whole-word grammar + lexicon lookup
  const words = normInput.split(" ").filter(Boolean);
  const SKIP_ARTICLES = new Set(["the", "a", "an", "of", "to"]);
  const matchedTokens: WordBreakdownToken[] = [];
  let unmatchedCount = 0;

  for (const w of words) {
    if (SKIP_ARTICLES.has(w)) continue;

    if (w in ENGLISH_GRAMMAR_MAP) {
      matchedTokens.push(ENGLISH_GRAMMAR_MAP[w]);
      continue;
    }

    const entry = findStrictLexiconMatch(w);
    if (entry) {
      matchedTokens.push({
        surface_script: entry.script,
        romanization: entry.romanization,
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

    unmatchedCount += 1;
    matchedTokens.push({
      surface_script: `[${w}]`,
      romanization: `[${w}]`,
      ipa: "/—/",
      gloss: "[no match]",
      grammar_role: "NO MATCH",
      etymology: "Unknown",
    });
  }

  const isMissingKey =
    !fallbackReason || /GEMINI_API_KEY/i.test(fallbackReason);

  return {
    translation_script: matchedTokens.map((t) => t.surface_script).join(" "),
    translation_roman: matchedTokens.map((t) => t.romanization).join(" "),
    ipa: `/${matchedTokens.map((b) => b.ipa.replace(/^\/|\/$/g, "")).join(" ")}/`,
    register_used: register,
    did_you_mean: null,
    word_breakdown: matchedTokens,
    grammar_note: !isMissingKey
      ? "AI model temporarily busy — showing offline dictionary lookup. Try again in a moment for full SOV AI translation."
      : unmatchedCount > 0
      ? `Offline Dictionary Mode: strict whole-word lookup (${unmatchedCount} word${
          unmatchedCount > 1 ? "s" : ""
        } had no exact lexicon match and stayed untranslated). Configure GEMINI_API_KEY for full open-ended SOV AI translation.`
      : `Offline Dictionary Mode: strict whole-word lexical lookup across all ${lexicon.stats.total} entries (full SOV verb conjugation requires Live AI Grounded Mode via GEMINI_API_KEY).`,
    engine: "offline-dictionary",
    fallback_reason: fallbackReason,
  };
}
