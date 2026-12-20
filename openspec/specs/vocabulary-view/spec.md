# vocabulary-view Specification

## Purpose

Shows a project's vocabulary as an offline, deterministic picture derived from `vocabulary.json`
and its corpus, so a reader can see term frequency, directory distribution and kept-versus-drift
retired occurrences without changing the standard or treating the picture as a gate.

## Requirements

### Requirement: View command flags

`vocab view` SHALL accept `--config <file>`, `--layout treemap|pack|bars|heatmap`,
`--by term|group|retired`, `--out <file>` and `--json`. Defaults SHALL be `--layout treemap` and
`--by term`. `--by` SHALL be accepted only with `treemap` and `pack`; `bars` and `heatmap` SHALL
reject it. Unknown flags and extra positionals SHALL exit 1.

#### Scenario: Default layout

- **WHEN** `vocab view` runs with a valid config
- **THEN** it exits 0 and prints HTML containing the treemap for the default `term` view

#### Scenario: Config and layout flags

- **WHEN** `vocab view --config other.json --layout bars` runs
- **THEN** it reads `other.json` and prints the stacked-bar layout

#### Scenario: Invalid flag combination

- **WHEN** `vocab view --layout bars --by term` or an unknown flag runs
- **THEN** it exits 1 and names the rejected option in the error

### Requirement: Corpus-scoped derived model

`vocab view` SHALL derive its model from the files matched by the config's `corpus` minus `exclude`
(the same files as `vocab check`), under the config's `root`. It SHALL add no config fields and
SHALL NOT modify the corpus, config or contract files except `--out`. Every declared term SHALL
appear, including one with zero mentions.

#### Scenario: Corpus scope only

- **WHEN** a word appears in a file matched by `corpus` and in a file outside `corpus` or inside `exclude`
- **THEN** only the corpus file's occurrences are counted

#### Scenario: Zero-mention term is present

- **WHEN** a declared term has no match in the corpus
- **THEN** the model contains the term with zero mentions and the page lists it in a note

#### Scenario: View is read-only

- **WHEN** `vocab view` runs without `--out`
- **THEN** the config, corpus and contract files are unchanged

### Requirement: Gate-aligned counts and allow coverage

Counts SHALL use the gate's matching rules: case-insensitive Unicode whole-term boundaries, the
derived plural of the last word, whitespace-loosened phrases and the longest retired phrase on
overlap. A retired match SHALL count as `kept` when it lies inside an allow-entry match and as
`drift` otherwise. The sum of `drift` SHALL equal `vocab check`'s unrecorded hit count for the same
config and corpus.

#### Scenario: Drift equals the gate's hits

- **WHEN** an uncovered retired word occurs in the corpus
- **THEN** the model's drift count for that term equals the number of `vocab check` hits

#### Scenario: Kept senses are not drift

- **WHEN** a retired word occurs only inside an allow entry's phrase
- **THEN** the occurrence is counted as kept and the term's drift stays zero

#### Scenario: Derived plural and boundaries

- **WHEN** the corpus contains a derived plural of a committed term or a longer word containing a term
- **THEN** the plural is counted and the longer word is not

### Requirement: Allow entries and unlinked allows

Each allow entry SHALL record its match count, file count and the retired phrases it contains,
matched with the gate's retired rules; one entry may link to several retired phrases. An allow
entry that contains no retired phrase SHALL be recorded with no term link and listed in the page
notes.

#### Scenario: One entry covers several retired phrases

- **WHEN** an allow phrase contains retired words belonging to two terms
- **THEN** the entry links to both terms and both retired phrases

#### Scenario: Unlinked allow entry

- **WHEN** an allow phrase contains no retired phrase
- **THEN** the entry is recorded with an empty term list and appears in the page notes

### Requirement: Directory grouping

Directory groups SHALL use the directory path after removing the prefix shared by every corpus file
and taking the next path segment; files with no remaining directory SHALL use `(root)`. Per term,
only groups with mentions SHALL appear, sorted by mentions descending then label by code unit. More
than 16 groups SHALL fold the smallest into one `other` node with summed counts.

#### Scenario: Shared prefix is stripped

- **WHEN** every corpus file is under `docs/en/docs` and files sit in `tutorial/` and `advanced/`, one directly in `docs/en/docs/`
- **THEN** the groups are `tutorial`, `advanced` and `(root)`

#### Scenario: Groups beyond sixteen fold

- **WHEN** a term's mentions span more than 16 directory groups
- **THEN** the 16 largest appear and the remaining groups' mentions are summed into `other`

#### Scenario: Ordering ties break by code unit

- **WHEN** two groups have equal mentions
- **THEN** the group with the lexicographically smaller label comes first

### Requirement: Derived model JSON

`vocab view --json` SHALL print a deterministic JSON object with scope totals (files, words, bytes,
mentions), grouping prefix, terms with canonical and retired counts (`phrase`, `count`, `kept`,
`drift`), per-group counts, and allow entries. It SHALL make no network request and write nothing
to disk.

#### Scenario: Model totals add up

- **WHEN** `vocab view --json` runs on a config with canonical and retired mentions
- **THEN** each term's `mentions` equals its canonical count plus its retired counts, and the sum of term mentions equals the scope's `mentions`

#### Scenario: JSON is deterministic

- **WHEN** `vocab view --json` runs twice on the same config and corpus
- **THEN** both runs print byte-identical JSON

### Requirement: Treemap layout

`treemap` SHALL render nested rectangles sized by mentions: with `--by term`, term blocks
subdivided by directory group; with `--by group`, directory-group blocks subdivided by term; with
`--by retired`, term blocks subdivided into canonical, kept and drift occurrences. Term blocks SHALL
carry their term label.

#### Scenario: Term to group treemap

- **WHEN** `vocab view --layout treemap --by term` runs
- **THEN** each term's rectangle area is proportional to the sum of its groups' mentions

#### Scenario: Group to term treemap

- **WHEN** `vocab view --layout treemap --by group` runs
- **THEN** each group's rectangle is subdivided into cells for the terms mentioned in it

#### Scenario: Retired treemap splits status

- **WHEN** `vocab view --layout treemap --by retired` runs
- **THEN** each term's block contains separate cells for canonical, kept and drift occurrences

### Requirement: Circle-packing layout

`pack` SHALL render nested circles sized by leaf mentions with the same three `--by` trees as
`treemap`, enclosing parent circles containing their children. Every circle node SHALL carry a
`<title>` tooltip with the full term, group and count context.

#### Scenario: Nested circles

- **WHEN** `vocab view --layout pack --by term` runs
- **THEN** each term circle contains its group circles and each leaf's area is proportional to its mentions

#### Scenario: Circle tooltips

- **WHEN** a node is rendered in the pack layout
- **THEN** its SVG group contains a `<title>` with the term, group and count

### Requirement: Stacked-bar layout

`bars` SHALL render one row per term with mentions greater than zero, stacked in canonical,
kept-retired and drift order, labelled with the total and sorted by mentions descending then
canonical by code unit. It SHALL reject `--by`.

#### Scenario: Bars show the three statuses

- **WHEN** a term has canonical, allow-kept and drift mentions
- **THEN** its row has three adjacent segments for canonical, kept and drift in that order

#### Scenario: Bars are ranked

- **WHEN** two terms have different mention totals
- **THEN** the larger term's row appears first

### Requirement: Heatmap layout

`heatmap` SHALL render a grid of terms as rows and directory groups as columns, with each cell
showing its mention count and shading that increases with the count; cells with zero mentions SHALL
remain blank. It SHALL reject `--by`.

#### Scenario: Cells show counts

- **WHEN** a term has mentions in a group
- **THEN** the matching cell displays the count and a darker fill than a cell with fewer mentions

#### Scenario: Empty cells stay blank

- **WHEN** a term has no mentions in a group
- **THEN** that cell shows no count and no fill

### Requirement: Self-contained accessible HTML page

By default `vocab view` SHALL print a complete HTML document to stdout; `--out <file>` SHALL write
the same document atomically and leave an existing file unchanged on failure. The page SHALL inline
its CSS and SVG, load no external resource or script, and include a legend, a data table and notes
for zero-mention terms and unlinked allow entries.

#### Scenario: Output is self-contained

- **WHEN** `vocab view` succeeds
- **THEN** stdout contains an inline `<svg>`, a data `<table>`, and no `<script>` or external `src`/`href` reference

#### Scenario: Chart has text alternatives

- **WHEN** a chart is rendered
- **THEN** it carries `role="img"` with a `<desc>`, and status values are present as text in the legend or table, not colour alone

#### Scenario: Out writes the same page atomically

- **WHEN** `vocab view --out view.html` runs
- **THEN** `view.html` equals the stdout output and a failed write leaves any existing file intact

### Requirement: Zero-mention and error behavior

A valid config whose corpus has no term mentions SHALL render a page stating that there are no
mentions, list every declared term and exit 0. A missing or invalid config, an empty corpus or a
failed `--out` write SHALL exit 1 with a clear error and no partial output file.

#### Scenario: Zero mentions is a page, not a failure

- **WHEN** the corpus matches files but no term has a mention
- **THEN** `vocab view` exits 0 and the page states there are no mentions and lists the terms

#### Scenario: Missing config fails

- **WHEN** `--config missing.json` points at no file
- **THEN** the command exits 1 and names the missing config

### Requirement: Deterministic offline output

`vocab view` SHALL be offline and deterministic: no network calls, clock reads, randomness,
timestamps or locale-sensitive sorting. Identical config and corpus SHALL produce byte-identical
HTML, SVG and JSON, ties SHALL break by code unit, and term colours SHALL follow config term order.

#### Scenario: Repeated runs are identical

- **WHEN** `vocab view --layout treemap` runs twice on the same config and corpus
- **THEN** both runs produce byte-identical output

#### Scenario: No network is needed

- **WHEN** `vocab view` runs with no network available
- **THEN** it exits 0 and produces the same page
