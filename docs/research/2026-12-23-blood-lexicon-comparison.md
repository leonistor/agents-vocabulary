# Blood Lexicon vs. `vocab` — comparison

**Question:** `~/srcs/blood` has a "lexicon" that looks related to `vocab`. How do they overlap, and where does each do something the other does not?

**Short answer:** they share the motto and the one-home principle, but solve different halves of the naming problem. Blood's Lexicon is a **closed grammar for API identifiers** in one language, checked on declarations by compiler lints. `vocab` is an **open registry of concept words** across docs/specs/code contracts, checked on text by a derived retired-word gate. Blood's closest analogue to `vocab check` is a three-term regex inside `tools/kaizen-check`'s docs-drift audit.

## 1. Scope and unit of work

| | Blood Lexicon | `vocab` |
|---|---|---|
| Motto | "One meaning, one word. One word, one promise." (`docs/lexicon.md:3`) | "One word per concept, kept true." (`README.md:5`) |
| Governs | Operation vocabulary (closed) — verbs, ownership/conversion, mutation, lifecycle, absence, noun taxonomy, modifier word order, companion/service naming, folder layout | Domain vocabulary (open) — canonical concept words and the words they retire, across specs, docs, payload keys, UI labels, identifiers |
| Unit | A public declaration's name, signature, and shape (`struct`, `fn`, field, param, `service` op, `@deriver` output) | A phrase in a corpus file, with a canonical term, `means`, `retires`, `notes` |
| Domain words | Free: "Introduce `Handshake`, `Glyph`, or `Invoice` freely" (`docs/lexicon.md:25`) | The entire point: chosen per project, recorded one row per concept |
| Language | Blood only (`std/` and `pkg/` public API; `blood.*` namespaces excluded) | Any repo, any language; text-based and offline |

Blood writes the semantic promise into the name itself: `as_*` borrow→view O(1), `to_*` borrow→owned copy, `into_*` move→owned reuse, `remove` vs `swap_remove` (`docs/lexicon.md:5-19`, `:90-119`). `vocab` deliberately stays out of identifier morphology — it retires *words*, not verb templates.

## 2. Source of truth and generated artifacts

- **Blood:** `docs/lexicon.md` (365 lines, 24 KiB budget in `tools/docs-budget.tsv`) is the normative prose, paired with `docs/blood-style.md` for everyday idioms. The executable rules live in `compiler/lint/std_naming.blood` (719 lines), with severity/tier in `compiler/lint/types.blood:92` (`RULE_META`) and path scoping in `compiler/lint/rules.blood:190` (`PATH_GATES`). The guide card `docs/guide/naming.md` is mirrored into `compiler/drive/guide_data.blood` and checked for staleness by `tools/kaizen-check:4320-4391`. There is **no single machine-readable config** for the standard: prose, lints, `PATH_GATES`, and docs drift are four homes kept in sync by review plus ratchets.
- **`vocab`:** `vocabulary.json` is the single standard. `vocab table --write AGENTS.md` generates the agent-facing table, `vocab table --check` guards it, `vocab check` derives matching rules from the same config, and `vocab spread` / `vocab view` read it. `docs/method.md` is method, not a second rule home.

## 3. Enforcement mechanics

**Blood** has two distinct enforcement layers:

1. `blood lint` — 11 naming rules (2 warnings: `lex_stutter_error`, `derive_output_concat`; 9 advice: `banned_knob_name`, `error_other_variant`, `multi_letter_generic`, `endian_suffix_missing`, `retired_std_alias`, `lex_stutter_type`, `lex_banned_suffix`, `lex_of_prefix`, `lex_make_constructor`). They inspect declarations, `fails`/`needs` signatures, path prefixes, and namespace; `{"lexicon": true}` in `blood-lint.json` opts a repo into ten of them across all paths, and `{"allow": ["rule_code"]}` suppresses individual rules (`docs/lexicon.md:363-365`, `compiler/drive/lint/config.blood:27`). Warnings gate CI; advice guides human review. Hardcoded exact exceptions sit in `std_naming.blood:374,447-463` (e.g. `pg.encode_copy_fail`).
2. `tools/kaizen-check` — POSIX sh/awk repo-hygiene gate with 18 checks, including: retired terms in normative docs (`K2|Model B|SystemClock`, `tools/kaizen-check:4320-4323`), a silent-clone `pub fn` ratchet (`tools/std-silent-clone-ratchet.tsv`, rows may only be deleted), a per-directory symbol-occurrence ratchet (`tools/symbol-ratchet.tsv`, caps may only shrink), byte caps on every normative page, link and coverage checks, and a zero-back-compat gate. Debt is pinned, never grandfathered by new rows.

**`vocab`:** one both-directions text gate over `corpus` globs minus `exclude` — retired word → fail; `allow` entry that matches nothing → fail; empty corpus → fail; blank `allow.reason` → validation error (`src/patterns.ts`, `AGENTS.md:23-26`). Matching is Unicode whole-term, case-insensitive, derived plurals on the last word, longest phrase wins. Exceptions are exact phrases with mandatory reasons, not rule codes or line numbers. Every `allow` entry must earn its place twice: a reason now, a live match on every future run.

## 4. Migration posture

- **Blood** embeds its future state in the standard: `(target)` annotations mark planned names vs. what compiles today, and §9 "Clean up first" pairs five current inconsistencies with planned names and the promise each keeps (`docs/lexicon.md:337-349`). Pre-alpha zero-back-compat means the old path is deleted and callers/tests/docs retargeted in one commit; no `@deprecated`, shims, or legacy wrappers (`AGENTS.md`). Ratchets are the mechanism for draining existing debt without a flag day.
- **`vocab`** measures a sweep instead: `vocab spread` gives before/after per-tree counts, `docs/method.md` chooses packaging (one change / contract change / guard), sweeps deepest first, keeps records and archives untouched, and closes with a post-archive residue grep and `vocab view` for review. No target-state table, no ratchet.

## 5. Where they overlap

- One canonical home per rule and generated or checked downstream prose.
- Deterministic, offline gates (except `vocab synonyms`/`neighbours`) suitable for CI and agent contracts.
- Explicit refusal of hand-written regexes that drift from the standard: Blood derives concrete rule checks from declared constants and pins deviations in ratchets; `vocab` derives its single regex from `retires`.
- Agent-facing entry points: `skills/blood/SKILL.md` §Naming + `AGENTS.md` + `blood guide naming`, vs. `AGENTS.md` §Vocabulary generated from config.
- Both treat records/archives as out of scope: Blood's docs-drift audit targets normative pages, `vocab`'s `corpus`/`exclude` keeps archive and research notes untouched.

## 6. What each has that the other lacks

**Blood only:**
- Signature-aware naming checks — ownership/conversion promises, `fails`/`needs` redundancy, absence contracts, modifier word order, companion naming, deriver output shape. `vocab` cannot tell you `get_cloned` should be `get().cloned()`.
- Severity tiers and incremental ratchets for adopting a standard over a 3.6M-line codebase without a flag day.
- A declared `(target)` state inside the standard itself.
- Docs-drift checks beyond words: byte budgets, unlisted pages, guide code that CI compiles, packages missing from `pkg/README.md`.

**`vocab` only:**
- A single config as the source of truth for canonical, retired, and allowed words, with a generated table checked against the config.
- Reasoned phrase-level allow entries that fail when stale — Blood's allow mechanism is rule-level suppression or pinned ratchet rows, neither requiring a reason nor failing when the debt disappears (stale rows only warn).
- Generalisation of Blood's retired-term check from a hardcoded three-word awk regex to any project's vocabulary, with plurals, overlap resolution, spread measurement, and `vocab view`.
- Optional naming aid (`synonyms`/`neighbours`) for picking a canonical word before writing the standard.

## 7. Reading for `vocab`

Blood validates the core `vocab` bet — a small deterministic gate over the words agents read keeps a large codebase honest — and adds a second, complementary layer that `vocab` does not attempt: enforcing the *shape* of API names against the language's ownership and effect model. The one `vocab` mechanism worth weighing against Blood's ratchets is strictness for legacy corpora; note that `vocab`'s own standing rule forbids softening allow entries to warnings, so any staged adoption would need to be an explicit mode rather than a relaxation of `check`.

No code or config in `vocab` was changed by this comparison.
