# Design: vocab-cli

## Context

Two guards implement the same recipe independently: `siterr`'s `test/helpers/vocabulary.js` (88
lines) plus `test/vocabulary.test.js`, and `servers`' `tests/test_vocabulary.py`. Both are sound on
the parts the recipe learned by experience (word boundary, plural as its own alternative, allow
list keyed to text not lines, stale-entry failure, self-tests). Both hand-maintain the retired list
in two places and carry dead alternatives (`templates?` already covering `page templates?`), and
neither is reachable outside its own test runner. The owner chose a standalone `~/work/vocab` repo —
Bun/TS CLI plus method docs, OpenSpec initialised — and a naming lookup behind the CLI and a skill,
not the `mcp-dict` MCP server.

## Goals / Non-Goals

**Goals:** one deterministic offline gate; one config as the home for terms, retirements and allow
entries; a table that is generated and checked from that config; a spread counter for before/after
measurement; synonyms/neighbours as an authoring aid; the method living in the repo.

**Non-Goals:** renaming code or driving OpenSpec changes (method prose only); publishing to npm;
migrating the siterr/servers guards now (they stay until release); replacing a human's reading of
prose.

## Decisions

**D1 — Bun/TypeScript, zero runtime dependencies.** `Bun.Glob` reads the corpus, built-in `fetch`
reaches Datamuse, `bun:test` covers the CLI. Dev dependencies are `typescript` and `@types/bun` only,
for `tsc --noEmit` and editor types. The CLI is `src/cli.ts` with a `#!/usr/bin/env bun` shebang and
the `bin` entry `vocab`. No build step.

**D2 — `vocabulary.json` is the single source; the markdown table is derived.** `terms[]` carries
`canonical`, `means?`, `retires?`, `notes?`; `allow[]` carries `phrase` and a required `reason`;
`corpus[]` and `exclude[]` are globs relative to the config's directory (`root` optionally overrides).
`vocab table` prints the table; `--check <file>` fails on drift; `--write <file>` replaces only the
vocabulary table in place and errors if none is present. This collapses siterr's two hand-synced
homes (table *retires* column and regex) into one.

**D3 — Plurals are derived; irregulars are explicit.** The last word of each retired phrase is
pluralized by suffix rule (`s/x/z/ch/sh` + `es`, consonant + `y` → `ies`, else + `s`) and emitted as
an explicit alternation beside the base — never `boxes?`. Irregular plurals (`analysis` → `analyses`)
are listed explicitly in `retires`. Alternatives are sorted longest first so an overlapping phrase
reports the longer match. Entries are matched with word boundaries, case-insensitively, with
whitespace runs loosened across line wraps.

**D4 — The allow-list is checks, not exemptions.** An entry permits the exact phrase it names
(whitespace-insensitive, case-insensitive, range containment) and must match at least once; a stale
entry fails. Config validation rejects a blank or missing reason, duplicate phrases and duplicate
retired words. `vocab check` fails when the corpus matches no files rather than reporting a clean
run, and prints `path:line: word` for each hit.

**D5 — Offline gate; network only for naming aids.** `check`, `table`, `spread` never touch the
network. `synonyms` maps to Datamuse `rel_syn`, `neighbours` to `ml`, limit 1–100, 10 s timeout,
clear error on failure. Datamuse is general English: it cannot know the project's senses, so its
output is an aid for spotting collisions with existing canonical terms, never evidence or gate
input. It replaces the `mcp-dict` MCP server (six tool schemas for two endpoints, unmaintained
since May 2026, no tests).

**D6 — Existing guards stay until release.** `siterr` and `servers` keep their guards; each AGENTS.md
gains a short migration note pointing at `~/work/vocab`. Their tables and allow-lists informed the
design and the siterr corpus is used as a live check during development.

## Risks / Trade-offs

- English plural rules miss irregulars → docs say list irregular plurals explicitly; the base form
  always matches, so the miss is an extra form, not a lost hit.
- Word-boundary prose matching can hit proper names (product names, paths) → allow entries carry the
  phrase and its reason; the method's kept list remains the prose companion.
- `table --write` edits a document → only the identified table block is replaced; tests cover
  surrounding prose and the no-table error.
- Datamuse availability/rate limits → lookup is optional and out of the gate; failure exits 1 with
  the query in the message.
- One more repo to maintain → the alternative is two diverging guards plus a cookbook recipe; the
  CLI is extracted from code that already exists.

## Migration Plan

Build and test the CLI in `~/work/vocab`; move the recipe to `docs/method.md`; point the opencode
cookbook and skill at it; add migration notes to `siterr` and `servers`. Existing guards are
untouched otherwise; rollback is deleting the new repo and reverting the pointer edits. A future
change migrates each guard to `vocab check` after release.

## Open Questions

None that block this change.
