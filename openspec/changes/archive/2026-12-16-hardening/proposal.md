# Proposal

## Why

The review showed the CLI's happy-path tests pass while several silent failure modes remain:
ASCII-only word boundaries miss accented and symbol terms, blank spread queries count every
word boundary, allow phrases over-permit, table lookup edits fenced examples, padded cells
drift permanently, binary detection is narrower than its spec, Datamuse responses lose the
query context, and the global argument parser ignores irrelevant flags. A gate that fails
open is worse than a missing gate.

## What Changes

- **BREAKING (config):** reject unknown config keys, a retired phrase equal to a canonical
  term, and embedded CR/LF in table cells; trim `means`/`notes`.
- Use Unicode-aware boundary lookarounds for retired words, allow phrases and spread; reject
  blank spread queries; derive plurals for non-ASCII words.
- Skip fenced and indented code blocks when locating the vocabulary table; preserve CRLF;
  write atomically and skip unchanged writes.
- Treat NUL-containing or invalid-UTF-8 files as binary in spread; test default skips.
- Wrap Datamuse body parsing and validate result items; every failure names the query.
- Per-command flag validation, `--flag=value`, friendly missing-file errors, normalised hit
  output, moving line counter and locale-independent ordering.
- Widen the demo corpus so archive exclusion is exercised; drop the redundant
  `meta-template` retirement that contradicts the method's overlap advice.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `vocabulary-gate`: config validation is strict (unknown keys, self-retired terms, cell
  text), matching and allow-list boundaries are Unicode-safe, allow phrases are
  boundary-delimited.
- `vocabulary-table`: table lookup ignores code blocks, preserves line endings and leaves
  matching files untouched.
- `term-spread`: blank queries are rejected, Unicode boundaries apply, binary files are
  NUL-or-invalid-UTF-8.
- `thesaurus-lookup`: malformed responses and malformed result items fail naming the query.

Out of scope: code-identifier scanning, SARIF/diff formats, per-folder configs, autofix —
all Phase 4 roadmap candidates or waiting/refused items.

## Impact

`src/patterns.ts`, `src/config.ts`, `src/table.ts`, `src/spread.ts`, `src/datamuse.ts`,
`src/cli.ts`, `src/corpus.ts`, `test/*`, `examples/demo/*`. No new dependencies; offline
commands stay deterministic.
