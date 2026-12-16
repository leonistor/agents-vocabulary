# term-spread Specification

## Purpose

Measures how widely a word has spread across a repository's trees before and after a sweep, so a
proposal quotes measured counts instead of handoff numbers.

## ADDED Requirements

### Requirement: Per-tree count

`vocab spread <word|phrase>...` SHALL count each query across the repository tree, case-insensitively
and on word boundaries, including singular and derived plural forms (whitespace runs loosened for
phrases), and group counts by top-level directory with files at the root grouped as `(root)`. It
SHALL report per-group counts and a total for each query, and support `--json` with
`{ word, groups, total }` entries.

#### Scenario: A word is counted per tree

- **WHEN** "template" appears in `src` (singular and plural), `docs` (capitalised) and a root `README.md`, and "themed" appears in `src`
- **THEN** the groups are `src: 2`, `docs: 1`, `(root): 2`, total 5, and "themed" is not counted

#### Scenario: An absent word reports zero

- **WHEN** the word appears nowhere
- **THEN** the result has an empty `groups` object and `total: 0`

### Requirement: Tree scan scope

The scan SHALL skip default generated and dependency directories (`.git`, `node_modules`, `dist`,
`build`, `.cache`, `.next`, `.astro`, `coverage`), skip binary files, and apply the config's `exclude`
globs when a config is present. With no `--config` and no `vocabulary.json` in the working directory,
it SHALL scan the working directory with no extra excludes.

#### Scenario: Excluded paths are not counted

- **WHEN** the config excludes `docs/**` and the word appears only in `docs` and `src`
- **THEN** only the `src` count is reported

### Requirement: Missing query

`vocab spread` with no word argument SHALL fail with a clear message and a non-zero exit code.

#### Scenario: No query

- **WHEN** the command is run without arguments
- **THEN** it exits 1 naming that spread needs at least one word or phrase
