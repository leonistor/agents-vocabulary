# Design

## Context

See `proposal.md` — Why. The reviewed modules are small and pure; every fix stays inside the
existing boundaries (`patterns.ts` owns matching, `config.ts` owns validation, `table.ts`
owns markdown, `spread.ts` walks the tree, `datamuse.ts` owns network).

## Goals / Non-Goals

**Goals:**

- No silent false negatives or false positives in matching.
- A gate that refuses malformed configuration instead of ignoring parts of it.
- Table edits target the real table only and are idempotent.
- Every error path preserves the query or path needed to act.

**Non-Goals:**

- No scanner framework, no dependency, no change to the command names.
- No code-identifier awareness or autofix in this change.

## Decisions

**D1 — One Unicode boundary helper.** Use lookarounds
`(?<![\p{L}\p{N}\p{M}_]) ... (?![\p{L}\p{N}\p{M}_])` with the `u` and `i` flags for retired
patterns, allow phrases and spread. JavaScript `\b` is ASCII-only, so `café` missed itself,
`cat` matched inside `caté`, and `C++` never matched. Lookarounds make every term match
whole symbols without rejecting punctuation. `pluralizeWord` accepts any Unicode letter end.

**D2 — Allow entries are whole phrases, not substrings.** Apply the same boundary helper
around `allowPattern` so `"template literal"` cannot permit a hit inside
`"template literalish"`; range containment stays unchanged.

**D3 — Config validation is closed-world.** Reject unknown top-level, term and allow keys
(a typo such as `retire` must not silently drop protection), reject a retired phrase equal
to a canonical term, trim `means`/`notes`/`retires`, and reject CR/LF inside any rendered
cell. `loadConfig` special-cases ENOENT only and reports other read errors verbatim.

**D4 — Fence-aware table search.** A line scanner tracks fenced code (``` or ~~~, opening
indent up to three spaces, matching closing fence at least as long) and indented code
(four spaces or a tab); candidate headers inside code are ignored. `renderTable` can emit
the document's detected EOL (CRLF when present). `writeTable` returns the original text
when unchanged; the CLI writes through a sibling temp file and rename, and skips writing
when bytes match.

**D5 — Binary means NUL or invalid UTF-8.** `spread` decodes with
`TextDecoder("utf-8", { fatal: true })`; a decode error or NUL byte skips the file. This
matches the spec's "skip binary files" without dependencies.

**D6 — Per-command flag table.** The dependency-free parser accepts `--flag value` and
`--flag=value`, then each command declares its allowed flags and positional arity. Unknown
or inapplicable flags fail with usage text. `spread` rejects whitespace-only queries at both
CLI and API layers.

**D7 — Datamuse validates shape.** Wrap JSON parsing in the query-named error, accept an
array whose items are objects with a non-empty string `word`, and preserve optional
`score`/`tags`. Tests replace global `fetch` with stubs; no live network in `bun test`.

**D8 — Determinism and display.** Sort with code-unit comparison instead of locale-sensitive
`localeCompare`; count lines with a moving cursor; collapse whitespace in the printed hit
word while keeping raw `hit.word` in JSON.

## Risks / Trade-offs

- [Unicode lookarounds need ES2018+] → Bun and the ESNext tsconfig target support them;
  named property escapes are standard.
- [Indented code detection can over-skip a table indented four spaces] → the table block is
  normally at column zero in AGENTS.md; test the decoy case.
- [Stricter config rejects previously tolerated configs] → marked breaking in the proposal;
  the only in-repo configs are updated.
