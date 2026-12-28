#!/usr/bin/env python3
"""
Audit & verification script for Zaban-i-Bohra (زبانِ بوہرہ).
Checks lexicon.json and all Markdown files in zaban-i-bohra/ for:
  1. Etymology tag counts, percentages, and proportion hierarchy.
  2. Duplicate entries (romanization; and (script, meaning) allowing legitimate homonyms),
     missing fields, and invalid etymology/register tags.
  3. Romanization & IPA consistency, including q/g alignment between romanization and IPA.
  4. Perso-Arabic script hygiene:
     - Banned ڑ in Zaban-i-Bohra text
     - Banned Arabic ي (U+064A) instead of Perso-Arabic ی (U+06CC)
     - Banned typos/anachronisms (شنظہ, طازہ, دردشے, جوال, دریائےِ)
     - Stray Latin letters mixed into Perso-Arabic tokens
"""

import json
import re
import sys
from collections import Counter
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
LEXICON_PATH = BASE_DIR / "lexicon.json"

ALLOWED_TAGS = {
    "Guj",
    "Yemeni Ar 1500s–1720s",
    "Farsi 1400s–1750s",
    "Levantine Ar 1500s–1750s",
    "Iraqi Ar 1225–1300s",
    "Basra Ar 1600s–1700s",
    "Port 1510s–1600s",
    "Classical/Shared Ar",
    "Modern Loan",
}

ALLOWED_REGISTERS = {"Bazaar", "Adabi", "Both"}
REQUIRED_FIELDS = [
    "category",
    "script",
    "romanization",
    "ipa",
    "meaning",
    "pos",
    "register",
    "etymology",
]

ARABIC_CHAR_RE = re.compile(r"[\u0600-\u06FF]")
LATIN_CHAR_RE = re.compile(r"[A-Za-z]")
MIXED_SCRIPT_TOKEN_RE = re.compile(
    r"(?:[\u0600-\u06FF]+[A-Za-z]+|[A-Za-z]+[\u0600-\u06FF]+)"
)
BANNED_SUBSTRINGS = ["شنظہ", "طازہ", "دردشے", "جوال", "دریائےِ"]


def check_lexicon():
    with open(LEXICON_PATH, encoding="utf-8") as f:
        data = json.load(f)

    entries = data.get("entries", [])
    total = len(entries)
    errors = []
    warnings = []

    seen_rom = {}
    seen_script_meaning = {}
    etym_counts = Counter()

    for idx, entry in enumerate(entries, 1):
        for field in REQUIRED_FIELDS:
            val = entry.get(field)
            if not isinstance(val, str) or not val.strip():
                errors.append(f"Entry #{idx}: missing or empty field '{field}'")

        rom = entry.get("romanization", "").strip()
        scr = entry.get("script", "").strip()
        ipa = entry.get("ipa", "").strip()
        meaning = entry.get("meaning", "").strip()
        reg = entry.get("register", "").strip()
        etym = entry.get("etymology", "").strip()

        if etym not in ALLOWED_TAGS:
            errors.append(f"Entry #{idx} ({rom}): invalid etymology tag '{etym}'")
        else:
            etym_counts[etym] += 1

        if reg not in ALLOWED_REGISTERS:
            errors.append(f"Entry #{idx} ({rom}): invalid register '{reg}'")

        # Duplicate romanization
        rom_key = rom.lower()
        if rom_key in seen_rom:
            errors.append(
                f"Duplicate romanization '{rom}' at #{seen_rom[rom_key]} and #{idx}"
            )
        else:
            seen_rom[rom_key] = idx

        # Duplicate (script, meaning) — allows legitimate homonyms with distinct meanings
        sm_key = (scr, meaning.lower())
        if sm_key in seen_script_meaning:
            errors.append(
                f"Duplicate (script, meaning) '{scr}' / '{meaning}' at #{seen_script_meaning[sm_key]} and #{idx}"
            )
        else:
            seen_script_meaning[sm_key] = idx

        # Script hygiene
        if "ڑ" in scr:
            errors.append(f"Entry #{idx} ({rom}): banned 'ڑ' in script '{scr}'")
        if "\u064a" in scr:
            errors.append(
                f"Entry #{idx} ({rom}): Arabic yeh 'ي' (U+064A) instead of Perso-Arabic 'ی' in '{scr}'"
            )
        if "\u0643" in scr:
            errors.append(
                f"Entry #{idx} ({rom}): Arabic kaf 'ك' (U+0643) instead of Perso-Arabic 'ک' in '{scr}'"
            )
        if LATIN_CHAR_RE.search(scr):
            errors.append(f"Entry #{idx} ({rom}): stray Latin letter in script '{scr}'")
        for bad in BANNED_SUBSTRINGS:
            if bad in scr:
                errors.append(
                    f"Entry #{idx} ({rom}): banned substring '{bad}' in script '{scr}'"
                )

        # Romanization & IPA hygiene
        if ARABIC_CHAR_RE.search(rom):
            errors.append(f"Entry #{idx} ({rom}): stray Arabic letter in romanization")
        if not (ipa.startswith("/") and ipa.endswith("/")):
            errors.append(f"Entry #{idx} ({rom}): IPA '{ipa}' must be enclosed in /.../")

        # q/g alignment check between romanization and IPA
        rom_has_q = "q" in rom.lower()
        ipa_has_q = "q" in ipa
        if rom_has_q and not ipa_has_q:
            errors.append(
                f"Entry #{idx} ({rom}): unaligned q/g — romanization has 'q' but IPA '{ipa}' lacks 'q'"
            )
        if ipa_has_q and not rom_has_q:
            errors.append(
                f"Entry #{idx} ({rom}): unaligned q/g — IPA '{ipa}' has 'q' but romanization lacks 'q'"
            )

    return total, etym_counts, errors, warnings


def check_markdown_files():
    md_errors = []
    md_notes = []

    for md_path in sorted(BASE_DIR.glob("*.md")):
        text = md_path.read_text(encoding="utf-8")
        for lineno, line in enumerate(text.splitlines(), 1):
            for bad in BANNED_SUBSTRINGS:
                if bad in line:
                    md_errors.append(
                        f"{md_path.name}:{lineno}: banned form '{bad}' found"
                    )

            if "\u064a" in line:
                md_errors.append(
                    f"{md_path.name}:{lineno}: Arabic yeh 'ي' (U+064A) found; use Perso-Arabic 'ی'"
                )

            for m in MIXED_SCRIPT_TOKEN_RE.finditer(line):
                md_errors.append(
                    f"{md_path.name}:{lineno}: mixed Arabic/Latin token '{m.group(0)}'"
                )

            if "ڑ" in line:
                is_meta_rule = any(
                    kw in line.lower()
                    for kw in [
                        "no `ڑ`",
                        "never `کپڑا`",
                        "banned",
                        "eliminat",
                        "flap",
                        "merges",
                        "merged",
                        "does not exist",
                        "historical",
                        "never use `ڑ`",
                        "carry `ڑ`",
                    ]
                )
                if is_meta_rule:
                    md_notes.append(
                        f"{md_path.name}:{lineno}: meta-linguistic reference to banned 'ڑ' (OK)"
                    )
                else:
                    md_errors.append(
                        f"{md_path.name}:{lineno}: banned 'ڑ' in Zaban-i-Bohra text: {line.strip()[:80]}"
                    )

    return md_errors, md_notes


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    total, etym_counts, lex_errors, lex_warnings = check_lexicon()
    md_errors, md_notes = check_markdown_files()

    print("=" * 68)
    print("ZABAN-I-BOHRA (زبانِ بوہرہ) — AUTOMATED LANGUAGE AUDIT")
    print("=" * 68)
    print(f"Total lexicon entries: {total} (target: 250–1100)")
    print()

    core_tags = [
        "Guj",
        "Yemeni Ar 1500s–1720s",
        "Farsi 1400s–1750s",
        "Levantine Ar 1500s–1750s",
        "Iraqi Ar 1225–1300s",
        "Basra Ar 1600s–1700s",
        "Port 1510s–1600s",
    ]
    separate_tags = ["Classical/Shared Ar", "Modern Loan"]

    print("--- Etymology Breakdown (All Entries) ---")
    for tag in core_tags:
        cnt = etym_counts.get(tag, 0)
        pct = (cnt / total * 100) if total else 0.0
        print(f"  {tag:<28} {cnt:>3}  ({pct:>5.1f}%)")

    print("\n--- Reported Separately ---")
    for tag in separate_tags:
        cnt = etym_counts.get(tag, 0)
        pct = (cnt / total * 100) if total else 0.0
        print(f"  {tag:<28} {cnt:>3}  ({pct:>5.1f}%)")

    yem = etym_counts["Yemeni Ar 1500s–1720s"]
    far = etym_counts["Farsi 1400s–1750s"]
    lev = etym_counts["Levantine Ar 1500s–1750s"]
    irq_bas = etym_counts["Iraqi Ar 1225–1300s"] + etym_counts["Basra Ar 1600s–1700s"]
    por = etym_counts["Port 1510s–1600s"]
    por_pct = (por / total * 100) if total else 0.0

    print("\n--- Proportion Hierarchy Checks ---")
    checks = [
        ("Lexicon size in [250, 1100]", 250 <= total <= 1100),
        (f"Heavy Yemeni ({yem}) > Decent Levantine ({lev})", yem > lev),
        (f"Heavy Farsi ({far}) > Decent Levantine ({lev})", far > lev),
        (f"Heavy Yemeni+Farsi ({yem + far}) >> Levantine ({lev})", (yem + far) > lev * 2),
        (f"Decent Levantine ({lev}) > Minor Iraqi+Basra ({irq_bas})", lev > irq_bas),
        (f"Minor Iraqi+Basra ({irq_bas}) > Very Minor Portuguese ({por})", irq_bas > por),
        (f"Portuguese very minor ({por_pct:.1f}% < 6.0%)", por_pct < 6.0),
    ]

    all_passed = True
    for label, ok in checks:
        status = "PASS" if ok else "FAIL"
        if not ok:
            all_passed = False
        print(f"  [{status}] {label}")

    print("\n--- Lint Results ---")
    print(f"  Lexicon errors:   {len(lex_errors)}")
    for e in lex_errors:
        print(f"    ERROR: {e}")
    print(f"  Lexicon warnings: {len(lex_warnings)}")
    for w in lex_warnings:
        print(f"    WARN:  {w}")
    print(f"  Markdown errors:  {len(md_errors)}")
    for e in md_errors:
        print(f"    ERROR: {e}")
    print(f"  Meta-rule notes:  {len(md_notes)} (explicit rule docs mentioning banned 'ڑ')")

    if lex_errors or md_errors or not all_passed:
        print("\nOVERALL STATUS: FAIL")
        sys.exit(1)
    else:
        print("\nOVERALL STATUS: PASS (0 errors)")
        sys.exit(0)


if __name__ == "__main__":
    main()
