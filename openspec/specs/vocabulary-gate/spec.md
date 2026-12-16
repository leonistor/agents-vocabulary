# vocabulary-gate Specification

## Purpose

Keeps a project's retired words out of its contract corpus: one config declares the canonical terms,
the words they retire and the exact phrases a reader may still need, and a deterministic check fails
when a retired word slips in or an allowance stops earning its place.

## Requirements

### Requirement: Vocabulary config

The config file (`vocabulary.json`, overridable with `--config`) SHALL declare `corpus` as a
non-empty array of glob strings, optional `exclude` globs, optional `root` relative to the config
file (default: the config's directory), and a non-empty `terms` array. Each term SHALL have a
non-empty `canonical` and optional `means`, `retires` and `notes`.

#### Scenario: A valid config loads

- **WHEN** `vocabulary.json` has a corpus, one term with a retired phrase and one allow entry with a reason
- **THEN** the config loads and its root is the config file's directory

#### Scenario: Root can point elsewhere

- **WHEN** the config sets `root` to `../repo`
- **THEN** the resolved root is the sibling `repo` directory

### Requirement: Config validation

Validation SHALL reject unknown object keys at the top level and in terms and allow entries, a
blank `canonical`, non-string `means` or `notes`, non-array `retires`, CR or LF inside any cell,
a duplicate canonical term, a retired phrase repeated or equal to a canonical term, and an allow
entry missing a non-empty `phrase` or `reason` or repeating a phrase. It SHALL trim cell text and
report every problem in one error.

#### Scenario: A blank allow reason is rejected

- **WHEN** an allow entry has a phrase and an empty reason
- **THEN** validation fails naming `allow[0].reason`, and the entry is not accepted as an exemption

#### Scenario: Duplicate terms are rejected

- **WHEN** two term rows have the same canonical word or the same retired phrase
- **THEN** validation fails naming the duplicate

#### Scenario: Unknown keys and self-retired terms are rejected

- **WHEN** a config contains an unknown key such as `retire`, or retires a term's own canonical word
- **THEN** validation fails naming the offending key or term

### Requirement: Retired-word matching

`vocab check` SHALL scan every file matched by `corpus` minus `exclude` and fail (exit 1) on any
retired word not covered by an allowed phrase. Entries SHALL match case-insensitively as whole
terms using Unicode-aware boundaries, with whitespace runs inside a phrase loosened, plus the
plural of the last word derived by suffix rule. An overlap SHALL report the longest matching
phrase.

#### Scenario: An unrecorded retired word bites

- **WHEN** a spec contains "The theme SHALL stay." and no allow entry covers it
- **THEN** the command exits 1 and prints `path:line: theme`

#### Scenario: A derived plural bites

- **WHEN** a spec contains "boxes" and a term retires "box"
- **THEN** the hit is reported, while "boxe" and "inbox" are not

#### Scenario: Non-ASCII and symbol terms match as whole terms

- **WHEN** a term retires `café`, `cat`, or `C++` and the corpus contains `café`, `caté`, or `C++` beside a space
- **THEN** `café` and `C++` match while `cat` does not match inside `caté`

### Requirement: Allowances and failures

An allow entry SHALL permit only its boundary-delimited phrase, matched case-insensitively across
whitespace runs, and SHALL match at least once; an entry matching nothing SHALL fail the check as
stale, naming the entry. A corpus that matches no files SHALL fail instead of reporting a clean run.

#### Scenario: An allowed phrase covers its hit

- **WHEN** a retired word occurs only inside an allow entry's phrase, matched across a line wrap
- **THEN** the command exits 0 and reports no hit

#### Scenario: An allow phrase does not cover a longer word

- **WHEN** the allow phrase is `template literal` and the text is `template literalish`
- **THEN** the retired word inside it is still reported as a hit

#### Scenario: A stale allow entry fails

- **WHEN** an allow entry's phrase matches nothing in the corpus
- **THEN** the command exits 1 and names the stale entry

#### Scenario: An empty corpus is an error

- **WHEN** the corpus globs match no files under the root
- **THEN** the command exits 1 instead of reporting a clean check

### Requirement: Machine-readable result

With `--json`, `vocab check` SHALL print an object with `ok`, `files`, `hits` (`path`, `line`,
`word`) and `stale` (the unmatched allow entries), and use the same exit codes as the text output.

#### Scenario: JSON output for a clean run

- **WHEN** the corpus is clean and every allow entry matches
- **THEN** `--json` prints `ok: true`, no hits and no stale entries, and the command exits 0
