# vocabulary-table Specification

## Purpose

Keeps the human-readable vocabulary table in a project's agent contract in step with the config that
drives the gate, so there is one home for the terms and the prose cannot drift silently.

## Requirements

### Requirement: Table rendering

`vocab table` SHALL print a markdown table with the exact header `| canonical | means | retires |
notes |`, an alignment row, and one row per term in config order. The canonical cell SHALL be bold,
retired words SHALL be italic and comma-separated, a missing `means` or `retires` SHALL render as
`—`, a missing or empty `notes` SHALL render as an empty cell, and a `|` inside a cell SHALL be
escaped.

#### Scenario: The table is printed from config

- **WHEN** the config has a term `mold` with means, retired words and notes, and a canonical-only term `view`
- **THEN** `vocab table` prints the header, the `**mold**` row with `*theme*, *template*`, and the `**view**` row with em dashes for means and retires

### Requirement: Table drift check

`vocab table --check <file>` SHALL locate the first markdown table outside fenced and indented code
blocks whose header is the vocabulary header and compare its rows cell-by-cell with the config. It
SHALL exit 0 when they match and exit 1 naming the first missing, extra or differing row otherwise.
A file with no such table SHALL fail.

#### Scenario: In-sync table passes

- **WHEN** the file's vocabulary table equals the rendered config table
- **THEN** the command exits 0 and prints that the file is in sync

#### Scenario: A changed cell fails

- **WHEN** a cell in the file differs from the config
- **THEN** the command exits 1, reports the file out of sync, and names the row with file and config values

#### Scenario: Unrelated tables are ignored

- **WHEN** the file contains another markdown table but no vocabulary table
- **THEN** the command exits 1 saying no vocabulary table was found

#### Scenario: A fenced example table is ignored

- **WHEN** a vocabulary-shaped table inside a fenced code block precedes the real vocabulary table
- **THEN** `--check` compares the real table and `--write` leaves the fenced example untouched

### Requirement: Table write

`vocab table --write <file>` SHALL replace only the vocabulary table block outside code blocks with
the rendered config table, leaving surrounding prose, other tables and code examples untouched,
preserving the document's line endings, and leaving the file unchanged when no vocabulary table
exists or the table already matches. It SHALL exit 1 without modifying the file when no vocabulary
table is present.

#### Scenario: Write repairs a drifted table

- **WHEN** the file has a vocabulary table with an old row and surrounding prose
- **THEN** the row is replaced from config, the prose is unchanged, and `--check` passes afterwards

#### Scenario: No table is not invented

- **WHEN** the file has no vocabulary table
- **THEN** the command exits 1 and the file is unchanged

#### Scenario: Writing preserves CRLF and is idempotent

- **WHEN** a CRLF document is written once and then written again unchanged
- **THEN** every line still ends with CRLF and the second write leaves the file untouched
