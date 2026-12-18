# Gate rules

Operational detail behind `SKILL.md`. The normative contract is
`openspec/specs/vocabulary-gate/spec.md` and `openspec/specs/vocabulary-table/spec.md` in the
`agents-vocabulary` repository; if this file and the specs disagree, the specs win.

## Commands and exit codes

| Command | What it does | Exit |
| --- | --- | --- |
| `vocab check [--config <file>] [--json]` | scans the corpus for retired words and checks every allow entry matched | 0 clean; 1 hits, stale entries, config/corpus errors |
| `vocab table [--config <file>]` | prints the rendered markdown table | 0 |
| `vocab table --check <file>` | compares the vocabulary table in `<file>` with the config | 0 in sync; 1 out of sync, missing table or unreadable file |
| `vocab table --write <file>` | replaces the vocabulary table block in `<file>` from the config | 0 written or already in sync; 1 missing table or unreadable file |
| `vocab spread <word\|phrase>... [--config <file>] [--json]` | counts each query per top-level tree, singular and derived plural | 0; 1 bad arguments |
| `vocab synonyms <word>` / `vocab neighbours "<phrase>"` | keyless Datamuse naming aid; the only network commands | 0; 1 lookup or argument errors |

`--config` defaults to `vocabulary.json` in the current directory; the config file's directory is
the project root unless its `root` says otherwise. Any usage or validation error exits 1. Both
`--flag value` and `--flag=value` are accepted.

## `vocab check`

Text output: one `path:line: word` per unrecorded hit, then one
`stale allow entry: "phrase" (reason) matches nothing` per unmatched allow entry. On success:
`vocab check: N files, M allow entries — clean`. With `--json`:

```json
{ "ok": true, "files": 22, "hits": [{ "path": "openspec/specs/x/spec.md", "line": 12, "word": "server" }], "stale": [{ "phrase": "old phrase", "reason": "…" }] }
```

- **Corpus:** files matching the `corpus` globs under the config's `root`, minus `exclude`; the walk
  skips dot entries. Matching is relative to `root`, `/`-separated. A run whose globs match no files
  after `exclude` is an error (`corpus matched no files under <root> ...`), never a clean pass.
- **Retired matching:** case-insensitive and Unicode-aware on whole terms. Letters, numbers,
  combining marks and `_` are word characters, so `café` and `C++` match as whole terms while
  `cat` does not match inside `caté`. Whitespace inside a phrase matches any whitespace run
  (including a line break). The last word also matches its derived plural: ending in `s`, `x`, `z`,
  `ch` or `sh` → `es`; consonant + `y` → `ies`; otherwise `s`; a word not ending in a letter is not
  changed. Irregular plurals (`analysis`, `analyses`) must be listed explicitly in `retires`.
  When several retired phrases overlap at a position, the longest phrase wins.
- **Allow entries:** each entry permits only its own exact, boundary-delimited phrase (case- and
  whitespace-insensitive), and only where that phrase covers the whole retired match. A hit inside
  a longer word is not covered (`template literal` does not cover `template literalish`). Every
  entry must match at least once; an entry matching nothing is reported as stale and fails the
  check. Entries are positions in text, not line numbers, so they survive edits above them.

### Closed-world config validation

`invalid vocabulary config (<path>):` lists every problem at once:

- Top level allows only `corpus`, `exclude`, `root`, `terms`, `allow`. `corpus` is a required
  non-empty array of non-empty glob strings; `exclude` is an optional array of non-empty glob
  strings; `root` is an optional non-empty string resolved relative to the config file; `terms` is
  a required non-empty array.
- Term rows allow only `canonical`, `means`, `retires`, `notes`. `canonical` is a required non-empty
  string; `means` and `notes` are optional strings; none may contain CR or LF. Cell text is trimmed.
  Canonical terms must be unique (case- and whitespace-normalised).
- `retires` is an optional array of non-empty strings, no CR or LF. A retired phrase may not repeat
  (within a row or across rows), and may not equal any canonical term in the config (both compared
  case- and whitespace-normalised).
- Allow entries allow only `phrase` and `reason`. Both are required non-empty strings with no CR or
  LF; `phrase` must be unique. A blank reason is an error naming
  `allow[i].reason: expected a non-empty reason (an entry is a decision, not an exemption)`.

Unknown keys inside the top level, a term row or an allow entry are rejected. A missing file
(`config not found: ...`) or invalid JSON fails before matching.

### Worked allow entry

```json
"allow": [
  {
    "phrase": "not from a template literal",
    "reason": "JavaScript term, not the retired design concept"
  }
]
```

The entry permits that boundary-delimited phrase wherever it appears with any whitespace run. It is
a decision about that text, not a licence for `template` in general: remove it when the sentence
stops using the phrase, or `vocab check` fails as stale.

## `vocab table`

Rendering (order follows `terms`, each row one line):

```markdown
| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **mold** | the design-authoring unit | *theme*, *template* | records keep their words |
```

The canonical cell is bold, retired words are italic and comma-separated, a missing `means` or an
empty `retires` renders as `—`, a missing or empty `notes` is an empty cell, and `|` inside a cell
is escaped as `\|`.

- **`--check <file>`** finds the first vocabulary-shaped markdown table outside fenced (``` or ~~~)
  and indented (4 spaces or a tab) code blocks, with header cells `canonical`, `means`, `retires`,
  `notes` (case-insensitive) and a valid delimiter row. Other tables and examples inside code fences are ignored. It
  compares cells trimmed; the first missing, extra or differing row is reported. No such table is
  a failure. Success prints `vocab table: <file> is in sync`.
- **`--write <file>`** replaces only that table block with the rendered table, preserving
  surrounding prose, other tables, code examples, the file's line endings (CRLF stays CRLF) and
  atomic replacement. If the table already matches, the file is not rewritten and the command
  prints `already in sync`. If no vocabulary table exists it exits 1 and leaves the file unchanged:
  it never creates a table. On the first table, paste the output of `vocab table` under a
  `## Vocabulary` heading once.
- `--check` and `--write` together is a usage error; so are positional arguments to `table`.
- Keep the contract file that holds the table out of `corpus`: the table names every retired word.
  Let `vocab table --check` guard that file.

## `vocab spread`

`vocab spread <word|phrase>...` counts occurrences case-insensitively across the tree, whole-term
and including the derived plural, grouped by top-level directory (`(root)` for root files). It skips
`.git`, `node_modules`, `dist`, `build`, `.cache`, `.next`, `.astro`, `coverage`, binary files
(NUL byte or invalid UTF-8) and the config's `exclude`. Caveats when using counts in a proposal:

- It reads the whole tree and ignores the config's `corpus`; mirror corpus exclusions in `exclude`
  to line the two up.
- It does not subtract `allow` entries; kept senses remain counted, so the after count is expected
  to be the kept occurrences, not zero.
- With no config present it counts from the current directory with no exclusions. Re-measure after
  a sweep rather than quoting earlier handoff numbers.
