---
name: vocab-maintenance
description: Keep a project's vocabulary standard true. Use when vocab check fails on a retired word or a stale allow entry, when a term or exception should be added, retired or corrected, when the generated vocabulary table drifts from vocabulary.json, or when the vocab guard needs wiring into tests or CI.
license: MIT
---

# Vocab maintenance

Keep an existing vocabulary standard honest: `vocabulary.json` declares one canonical word per
concept and the words it retires; `vocab check` keeps retired words out of the contract corpus;
`vocab table` keeps the generated table in step. This skill covers upkeep of an existing standard.
First-time adoption belongs to the `agents-vocabulary` repository's `docs/agents.md` steps.

Run `vocab` from `PATH`. If the command is missing, ask the user to install it
(`npm install -g agents-vocabulary`, Node ≥ 20.18) rather than substituting a checkout path.

## Hard rules

- Never hand-edit the generated vocabulary table: run `vocab table --write <file>` and review the
  diff. Never create a table with `--write` either — paste the output of `vocab table` once.
- Never add an allow entry without both the exact `phrase` and a specific `reason`; no file-level,
  word-level or regex exemptions.
- Never weaken a failure into a warning. A retired-word hit, a stale allow entry, an empty corpus,
  an invalid config, a missing table and a drifted table all fail and must be fixed.
- Never hand-type a regex: `vocab check` derives matching from `retires`.
- Never edit `openspec/changes/archive/**` or `docs/research/**` to make a check pass; records keep
  the words they were written with.
- Keep `check`, `table` and `spread` offline. `synonyms` and `neighbours` are candidate prompts only,
  never gate input; do not use them to decide a project's sense.

## Triage

From the project root (add `--config <file>` when the config is not `vocabulary.json`):

```sh
vocab check
vocab table --check AGENTS.md
```

| Output | Meaning | Do |
| --- | --- | --- |
| `path:line: word` | a retired word is in the corpus | rewrite it to the canonical term; only when the phrase is a kept ordinary sense, identifier, hostname or frozen name, add an exact allow entry with the decision as its reason |
| `stale allow entry: "phrase" (...) matches nothing` | the allow phrase no longer occurs | delete the entry or correct the phrase to the exact current text; keep the reason non-empty |
| `corpus matched no files ...` | the globs are wrong or everything is excluded | fix `corpus`/`exclude`; an empty corpus is an error, never a pass |
| `vocab table: FILE is out of sync` (or `no vocabulary table found`) | the contract table differs or is missing | run `vocab table --write FILE`, review the diff and re-run `--check`; if no table exists, paste the output of `vocab table` once under the heading |
| `invalid vocabulary config (...)` | malformed `vocabulary.json` | fix every named field; validation is closed-world and rejects unknown keys, blank reasons, duplicates and a retired word equal to a canonical term |

The table file is the contract an agent loads (usually `AGENTS.md`): keep it out of `corpus`,
because the table names every retired word, and guard it with `vocab table --check` instead.

## Change the standard

Edit `vocabulary.json`, then validate with both `vocab check` and `vocab table --check`:

- One term row per concept: `canonical` (required), `means`, `retires`, `notes`.
- `retires` holds singular words or short phrases. The plural of the last word is derived by suffix
  rule (`box` → `boxes`, `story` → `stories`, `stack` → `stacks`); list irregulars explicitly
  beside the base (`"analysis"`, `"analyses"`). Never retire a term's own canonical word.
- A retired phrase shared by two rows is an error; when phrases overlap, the longest match wins.
- `allow` entries are decisions: an exact, boundary-delimited, whitespace-normalised phrase plus a
  non-empty reason. The phrase must still match at least once or the check fails as stale. Reasons
  name the decision or the kept sense (for example "JavaScript term, not the retired design
  concept" or "the style guide quotes the retired term"); never "safe" or "ignore".
- Keep `means` and `notes` to one sentence; no CR or LF inside any cell.
- After a config or contract edit, regenerate the table with `vocab table --write <file>` and
  rewrite corpus prose in the same change; never leave the table to drift.

## Wire the guard

Put both commands in the project's test script or CI, using the `vocab` on PATH:

```sh
vocab check && vocab table --check AGENTS.md
```

On the first table: add a `## Vocabulary` heading to the contract file, paste the output of
`vocab table` under it once, then let `vocab table --write <file>` maintain it. Keep `corpus` globs
limited to the contract surface (specs, docs, instructions) and exclude generated files, archives
and research records.

## Reference

[`references/gate-rules.md`](references/gate-rules.md) holds the matching, validation, failure,
table and `vocab spread` rules, with a worked allow entry. The `agents-vocabulary` repository's
`docs/method.md` covers choosing terms and sweeping the corpus; its `README.md` holds the config
schema and CLI options. To show the standard as a read-only picture, use the optional
[`../vocab-view/SKILL.md`](../vocab-view/SKILL.md) skill; it never edits the config or the table.
