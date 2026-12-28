# Zaban-i-Bohra (زبانِ بوہرہ)

A naturalistic Indo-Aryan contact language built on a **colloquial Surti-Randeri Gujarati** grammatical spine and layered with **heavy Yemeni/Hadhrami Arabic**, **heavy Persian (Farsi)**, **decent indirect Ottoman-Levantine Arabic**, **minor Iraqi/Basra Arabic**, and **very minor Portuguese**—modeled on how Urdu emerged from Khari Boli, but anchored in the real maritime history of **Rander, Gujarat**.

---

## Table of Contents

1. **[01_overview_history.md](./01_overview_history.md)** — Corrected chronological history (1225 Kufan Navayats → Gujarat Sultanate/Mughal Farsi & Sunni Bohra emergence → 1530 Portuguese sack → 1600s Mocha/Hadhrami boom → indirect Ottoman-Levantine & Basra networks) and diglossic register split (*Bazaar* vs. *Adabi*).
2. **[02_phonology_sound_laws.md](./02_phonology_sound_laws.md)** — Complete IPA consonant/vowel charts, the Randeri Alveolar Shift (eliminating retroflex `ળ`, `ણ`, and `ڑ`), syllable/stress rules, and era-specific loanword adaptation (*qeltu* → *gelet*, Yemeni `/g/`, Levantine *imāla*, Farsi, Portuguese).
3. **[03_script_romanization.md](./03_script_romanization.md)** — Tailored Perso-Arabic orthography (no `ڑ`, short-vowel conventions, *izafat*) and unambiguous Romanization table.
4. **[04_grammar.md](./04_grammar.md)** — Nouns, plurals, oblique case/postpositions, *izafat*, pronouns/demonstratives, split-ergative verb conjugation, compound & conjunct verbs, negation, questions, and discourse markers.
5. **[05_lexicon.md](./05_lexicon.md)** & **[lexicon.json](./lexicon.json)** — 299 core entries organized by semantic domain with script, Romanization, IPA, POS, register, and strict era-specific etymology tags.
6. **[06_calibration_sentences.md](./06_calibration_sentences.md)** — All 12 baseline colloquial Gujarati sentences translated with morpheme-by-morpheme glosses, etymology tags, and notes.
7. **[07_dialogue_and_literature.md](./07_dialogue_and_literature.md)** — Extended Bazaar-register Rander conversation plus formal Adabi prose and poetic couplet.
8. **[verify_language.py](./verify_language.py)** — Automated Python linter auditing etymology proportions, tag validity, duplicates, Romanization hygiene, and banned script characters (retroflex flap `ڑ`, `ط`/`ظ` misspellings, stray Latin).

---

## Historical Timeline Summary

| Era | Historical Contact Layer | Key Anchor |
| :--- | :--- | :--- |
| **1225 CE–1300s** | **Iraqi Arabic** (*qeltu* → *gelet*) | Kufan **Navayat** (*Naita*) settlement in Rander; late-1200s post-1258 *gelet* `/g/` shift; medieval finance & weights (`dirham, fulūs, ṣarrāf, dallāl, raṭl`). |
| **1407–1750s** | **Heavy Persian (Farsi)** + **Sunni Bohra** rise | **Gujarat Sultanate (1407–1573)** & **Mughal Surat (1573)**; crystallization of the **Sunni Bohra** community (late 14th–16th c.), eventually dominating Rander. |
| **1510s–1600s** | **Very Minor Portuguese** | Duarte Barbosa's c. 1516 account; António da Silveira's **1530 sack of Rander**; coastal Daman/Diu contact (`kamro, varāndā, chāvi, mez, bālti`). |
| **1500s–1720s** *(Peak 1600s)* | **Heavy Yemeni / Hadhrami Arabic** | **al-Aydarus** scholars in Gujarat & the **1600s–c. 1725 Mocha–Surat coffee boom** (`gahwa, bunn, gišr, fūṭa, jalba, hūrī, lubān, ṣabr, qirš, gad, mā bīš`). |
| **Late 1500s–mid-1700s** | **Decent Indirect Ottoman-Levantine & Basra Arabic** | **Ottoman Basra–Aleppo/Damascus** caravan networks (e.g. Çelebi merchants) & Red Sea–Hijaz pilgrimage corridor (`gumruk, xawāja, daftar, xān, kīs, xurj, ḥakī, zalame, būm, tamar`). |

---

## Quick-Start Cheat Sheet

- **Pronouns:** `hũ / maĩ` (I), `tu / tame` (you), `ame` (we excl.), `u / e` (he/she/that), `e lokon / ai loko` (they).
- **Key Postpositions:** `e` (erg.), `ne` (to / and), `mã` (in), `thi` (from), `par` (on/at), `wāste` (for), `no/ni/nu/nā` (of).
- **Copula:** Present `chhũ / chhe / chhie / chho`; Past Bazaar `uto / uti / uthi / utā` (Adabi `hato / hati / hatā`); Negative `nathi`.
- **De-Retroflexion:** Historical `ળ → l`, `ણ → n`, `ڑ → r` (`کپرا` *kaprā*, `تھورو` *thoru*, `پروسی` *parosi*, `کھرکی` *khirki*). Soft alveolar `ṭ / ḍ` (`ٹ / ڈ`).
- **Orthography Rules:** Never use `ڑ`; spell short-vowel *new* as `نوو / نوا` (*navo / navā*), *anything* as `کہی` (*kahi*), Persian *fresh* as `تازہ` (*tāza*), and modern *bag* as `شنطہ` (*šanṭa*).
