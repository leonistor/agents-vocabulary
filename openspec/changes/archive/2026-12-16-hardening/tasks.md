# Tasks

## 1. Matching and config

- [x] 1.1 Unicode-aware boundary helper — layer: src. Add one boundary helper using `\p{L}\p{N}\p{M}_` lookarounds and `u` flag; use it for retired patterns, allow phrases and spread; support non-ASCII plural ends. Verify: unit tests for `café`, `caté`, `C++`, and allow prefix `template literalish` pass.
- [x] 1.2 Closed-world config validation — layer: src. Reject unknown keys at top level and in term/allow entries, reject canonical = retired, trim `means`/`notes`, reject CR/LF in cell fields; report non-ENOENT read errors verbatim. Verify: config tests cover each rejection and load error.
- [x] 1.3 Blank spread query — layer: cli. Reject whitespace-only queries in `runSpread` and `spreadWords`. Verify: unit and CLI tests exit 1 naming the non-empty query requirement.

## 2. Table, spread, Datamuse and CLI

- [x] 2.1 Fence-aware table targeting and safe writes — layer: src. Skip fenced and indented code in `findVocabularyTable`; preserve CRLF; skip unchanged writes; write the contract file atomically in the CLI. Verify: table tests for fenced decoy, CRLF, repeated-write idempotence and no-table file unchanged.
- [x] 2.2 Binary detection — layer: src. Decode spread files with fatal UTF-8 and skip NUL or invalid UTF-8 files. Verify: spread test with a NUL-less invalid-UTF-8 file and default-skipped directories.
- [x] 2.3 Datamuse validation — layer: src. Wrap JSON parsing in query-named errors and validate array items (`word` string, optional `score`/`tags`). Verify: mocked-`fetch` tests for network, non-2xx, malformed JSON, non-array and malformed items.
- [x] 2.4 Per-command CLI flags — layer: cli. Parse `--flag=value`, reject inapplicable flags and extra positionals per command, give friendly missing-file errors, normalise whitespace in printed hit words; moving line counter and code-unit ordering in matching/corpus/spread. Verify: CLI tests for rejected flags, `--config=`, blank spread query, failed `check --json`, and ordering/perf behaviour unchanged.

## 3. Demo, docs and integration

- [x] 3.1 Demo corpus and table — layer: examples. Widen the demo corpus to `openspec/**/*.md`, drop redundant `meta-template` retirement, regenerate `examples/demo/AGENTS.md`; verify demo test proves archive exclusion.
- [x] 3.2 Test and doc alignment — layer: test. Add invalid-JSON config test, overlapping corpus glob dedupe test, duplicate allow phrase/malformed field tests; verify README and docs match changed validation/CLI wording.
- [x] 3.3 Full verification — layer: test. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run status --check`. Verify: all exit 0.

## Workflow follow-up

- Archive after checks; regenerate `STATUS.md` and commit archive + roadmap + status together (same-day date prefix needs no seal edit).
