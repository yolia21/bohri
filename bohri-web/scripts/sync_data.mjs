#!/usr/bin/env node
/**
 * Build-time data sync script for bohri-web.
 * Reads STRICTLY READ-ONLY from ../zaban-i-bohra/ and writes self-contained
 * JSON artifacts into src/data/ so Vercel builds need zero parent-dir access.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, "..");
const SOURCE_DIR = path.resolve(WEB_ROOT, "..", "zaban-i-bohra");
const OUT_DIR = path.join(WEB_ROOT, "src", "data");

if (!fs.existsSync(SOURCE_DIR)) {
  console.error(`Source directory not found: ${SOURCE_DIR}`);
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

function readSource(filename) {
  return fs.readFileSync(path.join(SOURCE_DIR, filename), "utf-8");
}

function writeOut(filename, data) {
  fs.writeFileSync(
    path.join(OUT_DIR, filename),
    JSON.stringify(data, null, 2) + "\n",
    "utf-8"
  );
  console.log(`Synced src/data/${filename}`);
}

// 1. Sync lexicon.json with precomputed stats
const rawLexicon = JSON.parse(readSource("lexicon.json"));
const entries = rawLexicon.entries || [];

const byEtymology = {};
const byCategory = {};
const byRegister = {};
const byPos = {};

for (const e of entries) {
  byEtymology[e.etymology] = (byEtymology[e.etymology] || 0) + 1;
  byCategory[e.category] = (byCategory[e.category] || 0) + 1;
  byRegister[e.register] = (byRegister[e.register] || 0) + 1;
  byPos[e.pos] = (byPos[e.pos] || 0) + 1;
}

writeOut("lexicon.json", {
  ...rawLexicon,
  stats: {
    total: entries.length,
    byEtymology,
    byCategory,
    byRegister,
    byPos,
  },
});

// 2. Parse 06_calibration_sentences.md
const calMd = readSource("06_calibration_sentences.md");
const calBlocks = calMd.split(/^### Sentence (\d+)\s*$/m).slice(1);
const calibration = [];

for (let i = 0; i < calBlocks.length; i += 2) {
  const id = Number(calBlocks[i]);
  const body = calBlocks[i + 1];

  const baselineMatch = body.match(/\*\*Baseline:\*\*\s*\*"([^"]+)"\*/);
  const scriptMatch = body.match(/- \*\*Script:\*\*\s*(.+)/);
  const romanMatch = body.match(/- \*\*Romanization:\*\*\s*\*\*([^*]+)\*\*(.*)/);
  const glossMatch = body.match(
    /- \*\*Morpheme Gloss:\*\*\s*\r?\n\s*(.+)/
  );
  const noteMatch = body.match(/- \*\*Linguistic Note:\*\*\s*(.+)/);

  const glossRaw = glossMatch ? glossMatch[1].trim() : "";
  // Parse `surface` (`Etymology`, "meaning" / grammar)
  const glossTokens = [];
  const tokenRe = /`([^`]+)`\s*\(`([^`]+)`(?:[^)]*?),\s*([^)]+)\)/g;
  let m;
  while ((m = tokenRe.exec(glossRaw)) !== null) {
    glossTokens.push({
      surface: m[1].trim(),
      etymology: m[2].trim(),
      gloss: m[3].trim().replace(/^"|"$/g, ""),
    });
  }

  calibration.push({
    id,
    baseline: baselineMatch ? baselineMatch[1].trim() : "",
    script: scriptMatch ? scriptMatch[1].trim() : "",
    romanization: romanMatch ? romanMatch[1].trim() : "",
    variantNote: romanMatch && romanMatch[2] ? romanMatch[2].trim().replace(/^\*\(|\)\*$/g, "").trim() : "",
    glossRaw,
    glossTokens,
    note: noteMatch ? noteMatch[1].trim() : "",
  });
}

writeOut("calibration.json", { sentences: calibration });

// 3. Parse 07_dialogue_and_literature.md
const showMd = readSource("07_dialogue_and_literature.md");
const settingMatch = showMd.match(/\*Setting:\s*([^*]+)\*/);
const dialogueSection = showMd.split("## 7.2")[0];
const litSection = showMd.split("## 7.2")[1] || "";

const turns = [];
const turnRe = /\*\*(Yusuf|Salim):\*\*\s*\r?\n>\s*(.+)\r?\n>\s*\*\*([^*]+)\*\*\r?\n>\s*\*"([^"]+)"\*/g;
let tm;
let turnIdx = 1;
while ((tm = turnRe.exec(dialogueSection)) !== null) {
  turns.push({
    id: turnIdx++,
    speaker: tm[1].trim(),
    script: tm[2].trim(),
    romanization: tm[3].trim(),
    english: tm[4].trim(),
  });
}

const lingNoteMatch = dialogueSection.match(/\*\(Linguistic notes:\s*([^)]+)\)\*/);

// Prose
const proseSection = litSection.split("### Quatrain")[0] || "";
const proseQuotes = [...proseSection.matchAll(/^>\s*(.+)$/gm)].map((x) => x[1].trim()).filter(Boolean);
const adabiProse = {
  script: (proseQuotes[0] || "").replace(/^\*\*|\*\*$/g, ""),
  romanization: (proseQuotes[1] || "").replace(/^\*\*|\*\*$/g, ""),
  english: (proseQuotes[2] || "").replace(/^\*"|"\*$/g, ""),
};

// Rubai
const rubaiSection = litSection.split("### Quatrain")[1] || "";
const rubaiBlocks = rubaiSection
  .split(/\r?\n>\s*\r?\n/)
  .map((blk) =>
    blk
      .split(/\r?\n/)
      .map((l) => l.replace(/^>\s*/, "").trim())
      .filter((l) => l && !l.startsWith("#"))
  )
  .filter((b) => b.length > 0);

const scriptLines = (rubaiBlocks[0] || []).map((l) => l.replace(/^\*\*|\*\*$/g, ""));
const romanLines = (rubaiBlocks[1] || []).map((l) => l.replace(/^\*\*|\*\*$/g, ""));
const englishLines = (rubaiBlocks[2] || []).map((l) => l.replace(/^\*"?|"?\*$/g, ""));

const rubaiLines = scriptLines.map((s, i) => ({
  script: s,
  romanization: romanLines[i] || "",
  english: englishLines[i] || "",
}));

writeOut("showcase.json", {
  dialogue: {
    title: "Late Afternoon on a Rander Veranda (c. 1700–1720 CE)",
    setting: settingMatch ? settingMatch[1].trim() : "",
    turns,
    linguisticNotes: lingNoteMatch ? lingNoteMatch[1].trim() : "",
  },
  adabiProse,
  rubai: {
    title: "Rubā'ī (رباعی — AABA Quatrain)",
    lines: rubaiLines,
  },
});

// 4. Parse reference tables & concise prompt extracts from 01–04
const md01 = readSource("01_overview_history.md");
const md02 = readSource("02_phonology_sound_laws.md");
const md03 = readSource("03_script_romanization.md");
const md04 = readSource("04_grammar.md");

function parseMarkdownTable(md, headingSubstring) {
  const idx = md.indexOf(headingSubstring);
  if (idx === -1) return [];
  const slice = md.slice(idx);
  const lines = slice.split(/\r?\n/);
  const rows = [];
  let inTable = false;
  let headers = [];
  for (const line of lines) {
    if (line.trim().startsWith("|")) {
      const cells = line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim());
      if (!inTable) {
        headers = cells;
        inTable = true;
      } else if (cells.every((c) => /^:?-+:?$/.test(c))) {
        continue;
      } else {
        const obj = {};
        headers.forEach((h, i) => {
          obj[h] = cells[i] || "";
        });
        rows.push(obj);
      }
    } else if (inTable) {
      break;
    }
  }
  return rows;
}

const alphabetTable = parseMarkdownTable(md03, "## 3.2 Complete Alphabet");
const postpositionsTable = parseMarkdownTable(md04, "### Oblique Case & Postpositions");
const pronounsTable = parseMarkdownTable(md04, "## 4.2 Pronouns & Demonstratives");
const loanAdaptationTable = parseMarkdownTable(md02, "## 2.5 Era-Specific Loanword Adaptation");
const registerTable = parseMarkdownTable(md01, "### Diglossic Registers");

writeOut("reference.json", {
  alphabetTable,
  postpositionsTable,
  pronounsTable,
  loanAdaptationTable,
  registerTable,
  promptContext: {
    phonologySummary: md02.slice(0, 2600),
    scriptSummary: md03.slice(0, 2200),
    grammarSummary: md04.slice(0, 4200),
  },
});

console.log(`Sync complete: ${entries.length} lexicon entries, ${calibration.length} calibration sentences, ${turns.length} dialogue turns.`);
