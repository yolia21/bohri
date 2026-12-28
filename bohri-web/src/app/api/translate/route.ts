import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import calibrationJson from "@/data/calibration.json";
import lexiconJson from "@/data/lexicon.json";
import referenceJson from "@/data/reference.json";
import { checkBohriInput, sanitizeAiScript, stripDiacritics } from "@/lib/spellChecker";
import type {
  CalibrationSentence,
  LexiconData,
  TranslationResponse,
} from "@/types/language";

const lexicon = lexiconJson as LexiconData;
const calibration = (calibrationJson as { sentences: CalibrationSentence[] })
  .sentences;

const DEFAULT_PRIMARY_MODEL = "gemini-3.8-flash";
const FALLBACK_MODELS = [
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const RequestSchema = z.object({
  text: z.string().trim().min(1).max(400),
  direction: z.enum(["en-to-bohri", "bohri-to-en"]),
  register: z.enum(["Bazaar", "Adabi"]).default("Bazaar"),
});

const AiTokenSchema = z.object({
  surface_script: z.string(),
  romanization: z.string(),
  ipa: z.string(),
  gloss: z.string(),
  grammar_role: z.string(),
  etymology: z.string(),
  lemma: z.string().optional(),
  pos: z.string().optional(),
  register: z.enum(["Bazaar", "Adabi", "Both"]).optional(),
  origin_note: z.string().optional(),
});

const AiOutputSchema = z.object({
  translation_script: z.string(),
  translation_roman: z.string(),
  translation_english: z.string().optional(),
  ipa: z.string(),
  register_used: z.enum(["Bazaar", "Adabi"]),
  alt_register: z
    .object({
      register: z.enum(["Bazaar", "Adabi"]),
      script: z.string(),
      roman: z.string(),
    })
    .optional(),
  word_breakdown: z.array(AiTokenSchema),
  grammar_note: z.string(),
});

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
  error?: {
    message?: string;
  };
}

// Basic in-memory IP rate limit (25 requests / minute)
const rateMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const rec = rateMap.get(ip);
  if (!rec || now > rec.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (rec.count >= 25) return false;
  rec.count += 1;
  return true;
}

function sanitizeModelName(raw: string | undefined): string {
  if (!raw) return DEFAULT_PRIMARY_MODEL;
  const cleaned = raw
    .trim()
    .replace(/^["']+|["']+$/g, "")
    .trim()
    .replace(/^models\//i, "")
    .trim();
  return cleaned || DEFAULT_PRIMARY_MODEL;
}

function retrieveRelevantLexicon(inputText: string): string {
  const norm = stripDiacritics(inputText.toLowerCase());
  const words = norm.split(/[^a-z0-9\u0600-\u06FF]+/).filter((w) => w.length >= 2);

  const selected = new Map<string, (typeof lexicon.entries)[number]>();

  // 1. Keyword matches from the user's input (up to 40 matches)
  for (const e of lexicon.entries) {
    if (selected.size >= 40) break;
    const mLow = e.meaning.toLowerCase();
    const rLow = stripDiacritics(e.romanization.toLowerCase());
    const matched = words.some(
      (w) => mLow.includes(w) || rLow.includes(w) || e.script.includes(w)
    );
    if (matched) {
      selected.set(e.romanization, e);
    }
  }

  // 2. Fill remaining slots up to strict 60-entry cap with core verbs & particles
  for (const e of lexicon.entries) {
    if (selected.size >= 60) break;
    if (
      e.category === "Core Verbs & Conjunct Verbs" ||
      e.category === "Function Words, Discourse & Colloquialisms"
    ) {
      selected.set(e.romanization, e);
    }
  }

  return [...selected.values()]
    .map(
      (e) =>
        `${e.script} | ${e.romanization} | ${e.ipa} | ${e.meaning} | ${e.pos} | ${e.register} | ${e.etymology}${
          e.origin_note ? ` | Note: ${e.origin_note}` : ""
        }`
    )
    .join("\n");
}

async function callGeminiModel(
  model: string,
  apiKey: string,
  systemPrompt: string,
  userPrompt: string,
  includeThinkingBudget: boolean,
  signal: AbortSignal
): Promise<Response> {
  const generationConfig: Record<string, unknown> = {
    temperature: 0.2,
    maxOutputTokens: 2048,
    responseMimeType: "application/json",
  };
  if (includeThinkingBudget) {
    generationConfig.thinkingConfig = { thinkingBudget: 0 };
  }

  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig,
      }),
    }
  );
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "GEMINI_API_KEY not configured",
        fallback: "offline",
        fallback_reason: "GEMINI_API_KEY not configured",
      },
      { status: 503 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { text, direction, register } = parsed.data;
  const dym = direction === "bohri-to-en" ? checkBohriInput(text) : null;
  const effectiveInput = dym?.hasIssues ? dym.correctedText : text;

  const calibrationExamples = calibration
    .map((c) => `- "${c.baseline}" -> ${c.script} (${c.romanization})`)
    .join("\n");

  const ragLexicon = retrieveRelevantLexicon(effectiveInput);
  const primaryModel = sanitizeModelName(process.env.GEMINI_MODEL);
  const candidateModels = Array.from(
    new Set([primaryModel, ...FALLBACK_MODELS])
  );

  const systemPrompt = `You are the authoritative Zaban-i-Bohra (زبانِ بوہرہ) linguistic translator.
STRICT RULES:
1. Grammatical spine: Colloquial Surti-Randeri Gujarati (SOV, split-ergative with ergative 'e' [NOT Hindi-Urdu 'ne'], non-ergative 'lāvu' ["to bring"], Bazaar past copula uto/uti/uthi/utā vs Adabi hato/hati/hatā, exclusive 1pl ame, 3pl e lokon/ai loko, Gujarati 'so' = "all" [< sau], 'šū' = "what").
2. 2nd-person agreement & word order:
   - Familiar singular 'tu' ("you") ALWAYS takes 'چھے' (chhe) — e.g. 'تو کیم چھے؟' (tu kem chhe?) or 'تو شلون چھے؟' (tu šlon chhe?).
   - Plural/polite 'tame' ALWAYS takes 'چھو' (chho) — e.g. 'تمے کیم چھو؟' (tame kem chho?). NEVER output 'chho tu' or label 'chho' as 2sg.
   - Always use natural SOV word order ('tu šlon chhe' / 'tu kem chhe') and idiomatic vocatives ('yā ḥabībi' / 'māri jān') rather than stiff literal calques like 'māri maḥabbat'.
3. Orthography:
   - Basra/Iraqi 'šlon' ("how") is ALWAYS spelled 'شلون' (šlon, /ʃloːn/) — NEVER 'شنوں' or hyphenated 'šlo-n'.
   - NEVER use retroflex flap ڑ (always ر). NEVER use Arabic ي (U+064A) or Arabic ك (U+0643); ALWAYS use Perso-Arabic ی (U+06CC) and ک (U+06A9). Use چھ (not چھا), کہی (not کدی), تازہ (not طازہ), شنطہ (not شنظہ), نوو/نوا (not ناوو/ناوا), دریائے (never دریائےِ).
4. Etymology tags MUST be one of: Guj, Yemeni Ar 1500s–1720s, Farsi 1400s–1750s, Levantine Ar 1500s–1750s, Iraqi Ar 1225–1300s, Basra Ar 1600s–1700s, Port 1510s–1600s, Classical/Shared Ar, Modern Loan.
5. Register requested: ${register}. Also provide an alt_register preview in the opposite register (${register === "Bazaar" ? "Adabi" : "Bazaar"}).

REFERENCE GRAMMAR:
${referenceJson.promptContext.grammarSummary.slice(0, 2200)}

CALIBRATION EXAMPLES:
${calibrationExamples}

RELEVANT LEXICON ENTRIES:
${ragLexicon}

Respond ONLY with valid JSON matching this exact schema:
{
  "translation_script": "Perso-Arabic Bohri text",
  "translation_roman": "Romanized Bohri text",
  "translation_english": "Natural English translation (required for bohri-to-en, optional for en-to-bohri)",
  "ipa": "/full sentence IPA/",
  "register_used": "${register}",
  "alt_register": { "register": "${register === "Bazaar" ? "Adabi" : "Bazaar"}", "script": "...", "roman": "..." },
  "word_breakdown": [
    {
      "surface_script": "...",
      "romanization": "...",
      "ipa": "/.../",
      "gloss": "short English gloss",
      "grammar_role": "e.g. ERG, DAT, LOC, V.PST.PL, IZAFAT",
      "etymology": "exact allowed tag",
      "lemma": "optional citation form",
      "pos": "n./v./adj./etc.",
      "register": "Bazaar|Adabi|Both",
      "origin_note": "optional relay note"
    }
  ],
  "grammar_note": "1-2 concise sentences explaining key grammar, register, or etymology choices."
}`;

  const userPrompt =
    direction === "en-to-bohri"
      ? `Translate this English sentence into natural ${register}-register Zaban-i-Bohra:\n"${effectiveInput}"`
      : `Translate this Zaban-i-Bohra input into natural English and provide a full word-by-word interlinear breakdown (register context: ${register}):\n"${effectiveInput}"`;

  let activeModel = primaryModel;
  let lastTransientReason = "";
  try {
    let res: Response | null = null;

    for (let i = 0; i < candidateModels.length; i++) {
      activeModel = candidateModels[i];
      const attemptController = new AbortController();
      const attemptTimeout = setTimeout(() => attemptController.abort(), 7_500);

      try {
        res = await callGeminiModel(
          activeModel,
          apiKey,
          systemPrompt,
          userPrompt,
          true,
          attemptController.signal
        );

        // If model rejects thinkingConfig with HTTP 400, retry same model cleanly without thinkingConfig
        if (res.status === 400) {
          res = await callGeminiModel(
            activeModel,
            apiKey,
            systemPrompt,
            userPrompt,
            false,
            attemptController.signal
          );
        }
      } catch (err) {
        clearTimeout(attemptTimeout);
        const isAbort = err instanceof Error && err.name === "AbortError";
        lastTransientReason = isAbort
          ? `Gemini timeout on ${activeModel}`
          : `Gemini network error on ${activeModel}`;
        console.warn(`[/api/translate] ${lastTransientReason}; advancing fallback chain`);
        res = null;
        if (i < candidateModels.length - 1) {
          continue;
        }
        break;
      } finally {
        clearTimeout(attemptTimeout);
      }

      // Advance to next model on 404, 503, or 429
      if (
        (res.status === 404 || res.status === 503 || res.status === 429) &&
        i < candidateModels.length - 1
      ) {
        console.warn(
          `[/api/translate] Model ${activeModel} returned HTTP ${res.status}; retrying with ${candidateModels[i + 1]}`
        );
        if (res.status === 503) {
          await delay(400);
        }
        continue;
      }
      break;
    }

    if (!res || !res.ok) {
      const status = res?.status ?? 503;
      let apiMsg = "";
      try {
        const errJson = (await res?.json()) as GeminiResponse | undefined;
        apiMsg = errJson?.error?.message
          ? ` (${String(errJson.error.message).slice(0, 80)})`
          : "";
      } catch {
        // ignore parse failure
      }
      console.error(
        `[/api/translate] Gemini API HTTP ${status} for model=${activeModel}${apiMsg}`
      );
      const shortReason = !res && lastTransientReason
        ? lastTransientReason
        : status === 404
        ? `Model ${activeModel} not found (HTTP 404)`
        : status === 400 || status === 403
        ? `Gemini API key or model ${activeModel} rejected (HTTP ${status})`
        : status === 429
        ? `Gemini quota/rate limit on ${activeModel} (HTTP 429)`
        : status === 503
        ? `Gemini temporarily busy on ${activeModel} (HTTP 503)`
        : `Gemini error on ${activeModel} (HTTP ${status})`;
      return NextResponse.json(
        {
          error: shortReason,
          fallback: "offline",
          fallback_reason: shortReason,
        },
        { status: status === 503 ? 503 : 502 }
      );
    }

    const data = (await res.json()) as GeminiResponse;
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    // Filter out thinking parts (part.thought === true) before reading JSON text
    const textPart = parts.find((p) => p.thought !== true && typeof p.text === "string");
    const rawText = textPart?.text
      ?.trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (!rawText) {
      console.error(
        `[/api/translate] Empty non-thought response from model=${activeModel}`
      );
      return NextResponse.json(
        {
          error: `Empty response from ${activeModel}`,
          fallback: "offline",
          fallback_reason: `Empty response from ${activeModel}`,
        },
        { status: 502 }
      );
    }

    const aiJson = JSON.parse(rawText);
    const validated = AiOutputSchema.safeParse(aiJson);
    if (!validated.success) {
      console.error(
        `[/api/translate] JSON schema mismatch from model=${activeModel}`
      );
      return NextResponse.json(
        {
          error: `Schema validation failed on ${activeModel}`,
          fallback: "offline",
          fallback_reason: `AI schema mismatch (${activeModel})`,
        },
        { status: 502 }
      );
    }

    const out = validated.data;
    const { cleaned, wasSanitized } = sanitizeAiScript(out.translation_script);
    let anySanitized = wasSanitized;

    const sanitizedBreakdown = out.word_breakdown.map((tok) => {
      const s = sanitizeAiScript(tok.surface_script);
      if (s.wasSanitized) anySanitized = true;
      return {
        ...tok,
        surface_script: s.cleaned,
        etymology: (lexicon.allowed_etymology_tags.includes(
          tok.etymology as (typeof lexicon.allowed_etymology_tags)[number]
        )
          ? tok.etymology
          : "Unknown") as TranslationResponse["word_breakdown"][number]["etymology"],
      };
    });

    let altRegister = out.alt_register;
    if (altRegister) {
      const altClean = sanitizeAiScript(altRegister.script);
      if (altClean.wasSanitized) anySanitized = true;
      altRegister = { ...altRegister, script: altClean.cleaned };
    }

    const responsePayload: TranslationResponse = {
      translation_script: cleaned,
      translation_roman: out.translation_roman,
      translation_english: out.translation_english,
      ipa: out.ipa,
      register_used: out.register_used,
      alt_register: altRegister,
      did_you_mean: dym?.hasIssues ? dym : null,
      word_breakdown: sanitizedBreakdown,
      grammar_note: out.grammar_note,
      engine: "ai-grounded",
      post_sanitized: anySanitized,
    };

    return NextResponse.json(responsePayload);
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    const reason = isAbort
      ? `Gemini timeout on ${activeModel}`
      : `Gemini network/parse error on ${activeModel}`;
    console.error(`[/api/translate] ${reason}`);
    return NextResponse.json(
      { error: reason, fallback: "offline", fallback_reason: reason },
      { status: 504 }
    );
  }
}
