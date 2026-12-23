---
title: Blood Lexicon vs. vocab
description: A real-world comparison on the Blood language repo, with a working pilot, oracle review and honest verdict.
---

The [Blood](https://github.com/anomalyco/blood) language has its own **Lexicon**: a closed grammar
for API identifiers, checked by compiler lints and a repo-hygiene gate. Running `vocab` on Blood
answers a sharper question than "does this tool work?" — it shows where a prose vocabulary standard
complements a language's own naming rules, and where it does not.

**Short answer:** `vocab` is useful on Blood as a narrow **prose-contract complement**, not as a
replacement for Blood's Lexicon or lints. It enforces the `Opts`/`Cfg`/`Ctx` ban that `blood lint`
only partly covers (`Opts`/`Cfg`, advice tier, `std/`+`pkg/`), sizes renames with `vocab spread`,
and puts one generated table in `AGENTS.md`. It does **not** cover Blood's real code-level debt
(~59k `opts`/`cfg`/`ctx` occurrences, mostly `_`-compound identifiers that whole-term word
boundaries miss), and `vocab view` / Datamuse aids add little there.

## The two approaches

| | Blood Lexicon | `vocab` |
| --- | --- | --- |
| Motto | "One meaning, one word. One word, one promise." | "One word per concept, kept true." |
| Governs | Closed operation grammar: ownership/conversion, mutation, lifecycle, absence, noun taxonomy, modifier order | Open concept words: canonical terms, retires, reasoned allow entries across docs, specs and agent contracts |
| Enforcement | Declaration-level compiler lints (2 warnings, 9 advice), path gates, shrink-only ratchets, docs-drift checks | Text-level both-directions gate over a corpus: retired hit fails, stale allow fails, empty corpus fails |
| Exceptions | Rule-level suppression and pinned ratchet rows | Exact phrases with required reasons that must keep matching |
| Source of truth | Normative prose, lint constants, path gates, ratchet tables | One `vocabulary.json`; generated `AGENTS.md` table checked against it |

## What the pilot showed

The pilot on branch [`vocab-pilot`](https://github.com/anomalyco/blood/compare/dev...leonistor:vocab-pilot)
(public fork [`leonistor/blood`](https://github.com/leonistor/blood), pinned at `01327ac`) declares
three terms — **options** retires *opts*, **config** retires *cfg*, **context** retires *ctx* — over
19 normative prose files, with six phrase-level allow entries for English senses ("opts in") and
sentences that quote the ban. `vocab check` is clean with 0 drift; `vocab table --check AGENTS.md`
is in sync. Both failure directions were probed: a retired word in the corpus fails naming
`path:line: word`, and an allow entry that matches nothing fails as stale.

`vocab spread` measured the whole-tree debt behind those three words: `opts` 10,647, `cfg` 30,201,
`ctx` 18,093. That contrast — a clean agent contract beside a large code surface — is the honest
division of labour: prose contracts to `vocab`, identifiers to Blood's own lints and ratchets.
Wiring `vocab check` into Blood's CI was declined as adding no value, so the pilot stays a local
prose tool there.

## Records

- [Full comparison](https://github.com/leonistor/agents-vocabulary/blob/main/docs/research/2026-12-23-blood-lexicon-comparison.md)
- [Pilot, measurements and `oracle` review](https://github.com/leonistor/agents-vocabulary/blob/main/docs/research/2026-12-23-blood-vocab-pilot.md)
- [Example proposal and public-fork steps](https://github.com/leonistor/agents-vocabulary/blob/main/docs/research/2026-12-23-blood-example-proposal.md)
