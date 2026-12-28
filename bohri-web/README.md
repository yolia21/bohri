# Zaban-i-Bohra Web App (`bohri-web`)

Production Next.js (App Router) + TypeScript + Tailwind CSS web application showcasing **Zaban-i-Bohra (زبانِ بوہرہ)** and its Rander Sunni Bohra heritage, built for standalone deployment to Vercel (`bohri.vercel.app`).

## Features
- **Home (`/`):** Atmospheric Nastaliq hero, live lexicon stats, interactive mini translator preview, and language/history highlight cards.
- **Interactive Two-Way Translator (`/translate`):** English ⇄ Zaban-i-Bohra with Bazaar/Adabi register toggle, collapsible Perso-Arabic & diacritic keyboard helper, Google-Translate-style **"Did you mean?"** orthography/grammar/anachronism checker, word-by-word interlinear etymology tiles (LTR/RTL, Compact/Expanded, clickable token details), and **Hybrid AI + Offline Dictionary Mode**.
- **History & Trade Strata (`/history`):** Interactive SVG Indian Ocean monsoon & caravan route map, verified 1225–1750s chronology timeline, and live lexicon etymology chart.
- **Language Characteristics (`/language`):** Tabbed reference covering the Randeri Alveolar Shift, Perso-Arabic orthography, 100% Gujarati verb spine, all 12 calibration sentences, and Bazaar vs. Adabi switcher.
- **Searchable Dictionary (`/dictionary`):** Full 299-entry lexicon with multi-facet filters and relay `origin_note` cards.
- **Living Literature (`/showcase`):** c. 1700–1720 Rander dialogue, Adabi prose, and *Rubā'ī* quatrain with Nastaliq/Naskh and gloss toggles.

## Local Development

```bash
cd bohri-web
npm install
npm run sync   # Re-syncs read-only data from ../zaban-i-bohra/ into src/data/
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Enabling Live AI Translation (`GEMINI_API_KEY`)
By default, `/translate` works with **zero configuration** in **Offline Dictionary Mode** (instant spell-checker + 299-word lexicon + built-in phrases). To enable open-ended **AI Grounded Mode**:

1. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`.
2. On **Vercel**: open your project → **Settings → Environment Variables** → add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, defaulting to `gemini-2.5-flash`), then redeploy.

## Deploying to Vercel
- **Same repository:** Import the repo in Vercel and set **Root Directory** to `bohri-web`. Because `src/data/` is self-contained, Vercel builds without needing `../zaban-i-bohra/` at build time.
- **Standalone:** Deploy `bohri-web/` directly via `vercel` CLI.
