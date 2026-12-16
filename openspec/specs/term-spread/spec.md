# term-spread Specification

## Purpose

Measures how widely a word has spread across a repository's trees before and after a sweep, so a
proposal quotes measured counts instead of handoff numbers.

## Requirements

### Requirement: Per-tree count

`vocab spread <word|phrase>...` SHALL count each query across the repository tree, case-insensitively
as a whole term using Unicode-aware boundaries, including singular and derived plural forms
(whitespace runs loosened for phrases), and group counts by top-level directory with files at the
root grouped as `(root)`. It SHALL report per-group counts and a total for each query, and support
`--json` with `{ word, groups, total }` entries.

#### Scenario: A word is counted per tree

- **WHEN** "template" appears in `src` (singular and plural), `docs` (capitalised) and a root `README.md`, and "themed" appears in `src`
- **THEN** the groups are `src: 2`, `docs: 1`, `(root): 2`, total 5, and "themed" is not counted

#### Scenario: An absent word reports zero

- **WHEN** the word appears nowhere
- **THEN** the result has an empty `groups` object and `total: 0`

#### Scenario: Non-ASCII and symbol queries count as whole terms

- **WHEN** the query is `café` or `C++` and the tree contains `café` or `C++` beside a space
- **THEN** the occurrence is counted, while `café` does not match inside a longer word

### Requirement: Tree scan scope

The scan SHALL skip default generated and dependency directories (`.git`, `node_modules`, `dist`,
`build`, `.cache`, `.next`, `.astro`, `coverage`), skip binary files (containing a NUL byte or
invalid UTF-8), and apply the config's `exclude` globs when a config is present. With no `--config`
and no `vocabulary.json` in the working directory, it SHALL scan the working directory with no extra
excludes.

#### Scenario: Excluded paths are not counted

- **WHEN** the config excludes `docs/**` and the word appears only in `docs` and `src`
- **THEN** only the `src` count is reported

#### Scenario: Default directories and binary files are skipped

- **WHEN** the word appears in `node_modules`, `.git`, and a NUL-less file with invalid UTF-8
- **THEN** none of those files is counted

### Requirement: Missing query

`vocab spread` with no word argument, or a blank or whitespace-only query, SHALL fail with a clear
message and a non-zero exit code before counting.

#### Scenario: No query

- **WHEN** the command is run without arguments or with an empty string query
- **THEN** it exits 1 naming that spread needs at least one non-empty word or phrase
