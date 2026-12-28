export type EtymologyTag =
  | "Guj"
  | "Yemeni Ar 1500s–1720s"
  | "Farsi 1400s–1750s"
  | "Levantine Ar 1500s–1750s"
  | "Iraqi Ar 1225–1300s"
  | "Basra Ar 1600s–1700s"
  | "Port 1510s–1600s"
  | "Classical/Shared Ar"
  | "Modern Loan";

export type RegisterTag = "Bazaar" | "Adabi" | "Both";
export type TranslationRegister = "Bazaar" | "Adabi";
export type TranslationDirection = "en-to-bohri" | "bohri-to-en";

export interface LexiconEntry {
  category: string;
  script: string;
  romanization: string;
  ipa: string;
  meaning: string;
  pos: string;
  register: RegisterTag;
  etymology: EtymologyTag;
  origin_note?: string;
}

export interface LexiconData {
  language: string;
  script_name: string;
  version: string;
  allowed_etymology_tags: EtymologyTag[];
  entries: LexiconEntry[];
  stats: {
    total: number;
    byEtymology: Record<string, number>;
    byCategory: Record<string, number>;
    byRegister: Record<string, number>;
    byPos: Record<string, number>;
  };
}

export interface CalibrationToken {
  surface: string;
  etymology: string;
  gloss: string;
}

export interface CalibrationSentence {
  id: number;
  baseline: string;
  script: string;
  romanization: string;
  variantNote: string;
  glossRaw: string;
  glossTokens: CalibrationToken[];
  note: string;
}

export interface DialogueTurn {
  id: number;
  speaker: "Yusuf" | "Salim";
  script: string;
  romanization: string;
  english: string;
}

export interface ShowcaseData {
  dialogue: {
    title: string;
    setting: string;
    turns: DialogueTurn[];
    linguisticNotes: string;
  };
  adabiProse: {
    script: string;
    romanization: string;
    english: string;
  };
  rubai: {
    title: string;
    lines: {
      script: string;
      romanization: string;
      english: string;
    }[];
  };
}

export interface SpellIssue {
  code:
    | "BANNED_RETROFLEX"
    | "ARABIC_YEH"
    | "ARABIC_KAF"
    | "ORTHOGRAPHY"
    | "GRAMMAR"
    | "ANACHRONISM"
    | "FUZZY_TYPO";
  original: string;
  suggestion: string;
  label: string;
  explanation: string;
}

export interface DidYouMeanResult {
  hasIssues: boolean;
  correctedText: string;
  issues: SpellIssue[];
}

export interface WordBreakdownToken {
  surface_script: string;
  romanization: string;
  ipa: string;
  gloss: string;
  grammar_role: string;
  etymology: EtymologyTag | "Unknown";
  lemma?: string;
  pos?: string;
  register?: RegisterTag;
  origin_note?: string;
}

export interface TranslationResponse {
  translation_script: string;
  translation_roman: string;
  translation_english?: string;
  ipa: string;
  register_used: TranslationRegister;
  alt_register?: {
    register: TranslationRegister;
    script: string;
    roman: string;
  };
  did_you_mean: DidYouMeanResult | null;
  word_breakdown: WordBreakdownToken[];
  grammar_note: string;
  engine: "ai-grounded" | "offline-dictionary";
  model_used?: string;
  fallback_reason?: string;
  post_sanitized?: boolean;
}
