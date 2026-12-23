# Blood `vocab` pilot — tracking note

**Purpose:** keep the comparison, the applied pilot, and the review verdict in one place; gathered into [`examples/blood/`](../examples/blood/) (2026-12-23).

**Short answer — "is `vocab` useful for blood-lang?"**
Yes, as a narrow **prose contract complement**, not as a replacement for Blood's Lexicon or lints. `vocab check` + reasoned `allow` entries enforce the `Opts`/`Cfg`/`Ctx` ban that `blood lint` only partly covers (`Opts`/`Cfg`, advice tier, `std/`+`pkg/`), `vocab spread` sizes renames, and the generated `AGENTS.md` table gives agents one visible home for those words. It is **not** useful for Blood's real code-level naming debt (~59k `opts`/`cfg`/`ctx`, mostly `_`-compound identifiers that whole-term word boundaries miss), and `vocab view` / Datamuse aids add little here. Blood CI integration was declined as adding no value, so this stays a local prose tool there, not a gate; see §6.

## 1. Earlier comparison

[`2026-12-23-blood-lexicon-comparison.md`](2026-12-23-blood-lexicon-comparison.md) — Blood's Lexicon is a closed grammar for API identifiers in one language, enforced by compiler lints and `tools/kaizen-check`; `vocab` is an open concept registry enforced on text over a chosen corpus. Blood's nearest equivalent to `vocab check` is a three-term regex (`K2|Model B|SystemClock`) inside kaizen-check #18.

## 2. Pilot application

Branch `vocab-pilot` in `~/srcs/blood`, commit `40bcc85` (`docs(vocab): pilot vocabulary standard on agent contracts`), based on `dev` at `79e81d3`. Two files: `vocabulary.json` (new) and `AGENTS.md` (§Vocabulary added, 7512 bytes vs 8192 cap).

- **Corpus (16 files):** `AGENTS.md`, `docs/README.md`, `docs/guide/*.md`, `docs/compiler-workflow.md`, `skills/blood/SKILL.md`.
- **Exclude:** `AGENTS.md` (carries the generated table, which names every retired word), `docs/guide/naming.md` (standard card that teaches the banned abbreviations).
- **Terms (6):** `options` retires *opts*, `config` retires *cfg*, `context` retires *ctx*, `view` retires *get_view*, `clone` retires *get_cloned*, `find_byte` retires *find_byte_opt*. All taken from `docs/lexicon.md` §7 and §9 ("Clean up first").
- **Allow (5 reasoned phrases):** `opts in`, `opts into` (ordinary English verb), `caps, cfg` (live `tui.Runtime.new` signature), `get_view` and `get_cloned` (live std API names documented in agent contracts until the `(target)` lookup rename lands).
- No new dependency, `.sh` guard, or CI job: Blood's `AGENTS.md` forbids new shell tooling and its one-runtime-dependency posture makes an npm CLI in CI a separate decision. The two guard commands are stated in `AGENTS.md` §Vocabulary and were run locally.

## 3. Verification results (2026-12-23)

| Command | Result |
| --- | --- |
| `vocab check` | `16 files, 5 allow entries — clean` |
| `vocab table --check AGENTS.md` | `AGENTS.md is in sync` |
| `vocab table --write AGENTS.md` | `AGENTS.md is already in sync` |
| `vocab view --json` | 16 files, 12,730 words, 95 mentions; 0 drift; 16 kept by allow (opts 2, cfg 1, get_view 12, get_cloned 4); 0 mentions for `ctx` and `find_byte_opt` |
| `vocab spread opts cfg ctx get_view get_cloned find_byte_opt --json` | whole-tree totals: `opts` 10,643; `cfg` 30,198; `ctx` 18,090; `get_view` 2,225; `get_cloned` 2,934; `find_byte_opt` 40 |
| `tools/kaizen-check` | all hard checks pass (`normative docs (29 files)`, `docs drift (29 pages)`); two pre-existing warnings unrelated to the pilot (folder breadth `std`, stale `@_exit` ratchet row) |

## 4. Observations to carry into the example

- **Measured debt vs. contract cleanliness:** `spread` exposes six-figure whole-tree debt (`cfg` 30,198, `ctx` 18,090) while the agent-facing corpus is clean with 0 drift. The numbers make the "start at the contract, don't sweep the tree in one flag day" strategy concrete.
- **English collisions are the real friction:** retiring `opts` immediately caught `"opts in"` and `"opts into"` as ordinary verbs, needing two exact phrase allow entries with reasons. `vocab`'s both-directions gate (stale allow fails) keeps those honest.
- **Overlap with existing gates:** kaizen-check #18 already hard-fails on `K2`, `Model B`, `SystemClock` in the same doc set; `vocabulary.json` could absorb those three terms and retire the hardcoded regex, at the cost of needing `vocab` available in CI.
- **Exclusions are a real choice:** `docs/lexicon.md` and `docs/blood-style.md` deliberately name retired APIs to teach the standard, so they behave like records. `docs/guide/naming.md` was excluded for the same reason; `docs/guide/traps.md` stayed in with `get_view` kept by allow.

## 3b. Revision after oracle review (`01327ac`, 2026-12-23)

Fixed in `~/srcs/blood` only — **no changes to `vocab`'s code or CLI were needed**. `vocabulary.json` now declares 3 non-contradictory abbreviation terms (`options`/`opts`, `config`/`cfg`, `context`/`ctx`) and drops `view`/`get_view`, `clone`/`get_cloned`, `find_byte`/`find_byte_opt`, which conflicted with live APIs or `blood lint`'s own replacements.

- **Corpus widened to 19 files:** `docs/README.md`, `docs/blood-style.md`, `docs/compiler-workflow.md`, `docs/guide/*.md`, `docs/lexicon.md`, `skills/blood/SKILL.md`; `exclude: ["AGENTS.md"]` only, with the reason stated in `AGENTS.md` §Vocabulary.
- **Allow (6 phrases, none equal to a retired phrase):** `opts in`, `opts into`, `opts a repository into` (ordinary English verb), `caps, cfg` (live UI guide parameter), and the two sentence-level quotes of the ban in `docs/guide/naming.md` and `docs/lexicon.md` ("not `Opts`, `Cfg`, or `Ctx`" / "never `Opts`, `Cfg`, or `Ctx`").
- **Target-state guard** added to `AGENTS.md` §Vocabulary: "Until a rename lands, call today's API name; `docs/lexicon.md` pairs live APIs with planned ones."
- `AGENTS.md` 7,234 bytes (cap 8,192). `vocab check`: `19 files, 6 allow entries — clean`. `vocab table --check AGENTS.md`: in sync. `vocab view --json`: 48 mentions, 0 drift, 10 kept (opts 5, cfg 3, ctx 2). `vocab spread opts cfg ctx`: `opts` 10,647, `cfg` 30,201, `ctx` 18,093. `tools/kaizen-check`: all hard checks pass, same two pre-existing warnings.
- **Gate-bites probes (temporary files, removed):** inserting `Use opts for per-call choices.` into `docs/guide/_vocab_probe.md` → exit 1, `docs/guide/_vocab_probe.md:1: opts`; adding a non-matching allow entry to a temp config → exit 1, `stale: [{"phrase": "retired knob name in prose", ...}]`.

## 5. Oracle review (`oracle`, 2026-12-23)

Oracle re-ran `vocab check`, `vocab table --check`, `vocab view --json`, `vocab spread opts cfg ctx --json`, and inspected `src/patterns.ts`, `docs/lexicon.md`, `compiler/lint/std_naming.blood`, `compiler/lint/rules.blood:190`, `tools/kaizen-check:4320-4391`, `tools/docs-budget.tsv`, `tools/symbol-ratchet.tsv` and `.github/workflows/ci.yml`. Read-only, no files changed.

**Verdict: net neutral as applied; net positive only if re-scoped and wired.**

### Human development

- Genuine help: prose enforcement Blood lacks. `tools/kaizen-check:4320-4323` hardcodes `K2|Model B|SystemClock`; `docs/lexicon.md:269` ("never `Opts`, `Cfg`, or `Ctx`") is prose with no gate, and `ctx`/`Ctx` is linted nowhere (`BannedKnobName` covers only `Opts`/`Cfg`, path-gated to `std/`+`pkg/`, advice tier, and root `blood-lint.json` is absent so `{"lexicon": true}` is off). `allow` entries with required reasons beat rule-level suppression and warn-only stale ratchet rows. `vocab spread` is the right sizing tool, which Blood lacks.
- Redundant/weaker: 2 of 6 terms duplicate a compiler lint; `SN_RETIRED_LEAVES` (`std_naming.blood:447-452`) already has `find_byte_opt → find_byte` and `lookup_view → get_view`, and `SN_RETIRED_QUALIFIED:455` has `Vec.view_at → Vec.get_view` — so `blood lint` tells authors *use `get_view`* while `vocabulary.json` retires it. Two machine-readable homes, opposite directions, in a repo whose motto is one home per rule. `vocab view` (95 mentions over 81 KB / 12,730 words) and `synonyms`/`neighbours` (~zero value for a closed operation grammar; domain nouns are deliberately free) add little here.

### Agentic development

- **The generated table can actively mislead an agent.** It states target state as canonical without lexicon §1's *"Until a row lands, call today's name"* guard. An agent obeying "**view** retires *get_view*" writes `m.get(k)` — which today fails `NotFound` and clones on a hit (`docs/guide/naming.md:63`, `docs/blood-style.md:233`), the exact hidden clone the lexicon exists to prevent. Likewise "**find_byte** retires *find_byte_opt*" invites `find_byte(x)` while live `std.bytes.find_byte_opt` returns `Option<u64>` and today's `find_byte(from, to, x)` returns a sentinel.
- **Two terms are switched off, not enforced.** `{"phrase": "get_view"}` and `{"phrase": "get_cloned"}` are bare retired phrases, so `scanVocabulary` (`src/patterns.ts:144`) covers every corpus-wide occurrence; a new guide page using `m.get_view(k)` passes. An allow entry that *is* the retired phrase is a licence, not a decision.
- **False positives cost rows.** `opts in` / `opts into` each need their own entry because the right boundary blocks the shorter phrase; short phrases become corpora-wide licences as the corpus grows.
- **A text gate only changes agent behaviour through CI.** Nothing runs `vocab`: `rg vocab tools/ .github/` is empty; CI runs `tools/kaizen-check --strict` (`ci.yml:61-64`) with no vocab step. `skills/blood/SKILL.md:123` already carries the naming contract plus `blood guide naming`.

### Honesty of the pilot

- **Corpus = the files where the words don't appear.** `docs/lexicon.md` (all six words) and `docs/blood-style.md` (`get_view` ×3, `get_cloned` ×2, `find_byte_opt` ×1) are in neither `corpus` nor `exclude` — silently out of scope. `docs/guide/naming.md` is excluded although phrase-level allow entries exist exactly for sentences that must name a retired word. Every normative naming document is outside the gate.
- **The gate cannot fail as configured.** 0 drift on day one, all 16 retired occurrences pre-allowed, 6 of ~59,000 whole-tree `opts`/`cfg`/`ctx` occurrences in scope. No evidence that the check bites.
- **Word boundaries miss code-shaped compounds.** `ctx_ptr`, `ctx_arena`, `CtxPtr`, `opts_map`, `get_view_v2`, `find_byte_opt_from` all escape because `_` is a word character (`src/patterns.ts:7-8`), so widening `corpus` to `.blood` buys little.
- **Zero new decisions.** All six terms come from lexicon §7 and §9 rows 2–3; the genuinely open items (`Map.lookup` deletion, the planned `lex_vocabulary` lint, closed operation verbs) are absent or inexpressible.
- **Real cost:** `AGENTS.md` 6,317 → 7,512 bytes against the 8,192-byte hard cap (`tools/docs-budget.tsv:3`), leaving ~680 bytes ≈ 3–4 more rows. The generated table competes with agent instructions for a fixed budget.

### Strongest argument against & one change that most improves value

- **Strongest argument against:** the gate covers the wrong 0.01% of the problem — 16 markdown files with 6 pre-allowed occurrences, two terms disabled by corpus-wide licences, nothing in CI, 1.2 KB of a capped contract, and a second partly contradictory home for rules `blood lint` owns; meanwhile ~59k retired-word occurrences live in `compiler/`, `apps/`, `pkg/` as `_`-compound identifiers `vocab` cannot match.
- **One change that most improves value:** make it a gate that **can fail**, in one commit — add `vocab check && vocab table --check AGENTS.md` to `tools/kaizen-check` (the `--strict` CI job already exists) and widen `corpus` to `docs/lexicon.md`, `docs/blood-style.md`, `docs/guide/naming.md` with phrase-level allow entries for the sentences that must name a retired word. That is what the allow model is for, demonstrates the check biting, and turns the table into a contract.
- **Tool-side runner-up (a real `vocab` gap):** validation should reject an `allow` phrase identical to a retired phrase (or require a `path`/`anchor`), because today it silently disables that term across the whole corpus while still looking like a decision.
- **For "net positive":** plus a target-state guard in the table — carry *"Until a row lands, call today's name"* into generated `notes`, or add a `status: live | target` column that `vocab table` renders. For the code surface, Blood's own machinery (`opts`/`cfg`/`ctx` rows in `tools/symbol-ratchet.tsv` plus `{"lexicon": true}`) is the better answer, leaving `vocab` its honest niche as the prose complement.

## 6. Follow-ups when gathering into `examples/blood/`

**Done in the pilot (`01327ac`):** widened corpus to all normative naming docs, removed bare retired-phrase allows, added target-state guard, documented the `AGENTS.md` exclusion, and proved both gate-failure directions with probes.

**Declined (Leo, 2026-12-23):** wiring `vocab check` into Blood's CI / `tools/kaizen-check` — "no, doesn't add value". No `agents-vocabulary` dependency in Blood; the pilot is a local prose contract only.

**Still open:**
2. **Optional `vocab` CLI improvements** (would be changes in this repo): reject `allow.phrase` equal to a retired phrase (or require a path anchor), and carry a target-state guard in generated table `notes` or a `status: live | target` column. Neither is needed for the fixed pilot.
3. For the example README: quote the two negative probes (retired-word hit, stale allow) alongside the clean run, the `vocab spread` totals, and Blood's `symbol-ratchet.tsv` to show the honest division of labour — prose contracts to `vocab`, code identifiers to Blood's own lints and ratchets.
