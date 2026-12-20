---
title: Commands
description: All seven vocab commands, their flags, exit codes, and how spread and view differ.
---

| Command | What it does |
| --- | --- |
| `vocab check [--config file] [--json]` | Fails (exit 1) on a retired word in the corpus or a stale allow entry; prints `path:line: word` per hit. `--json` prints `{ ok, files, hits, stale }`. Offline. |
| `vocab table [--config file]` | Prints the markdown table (`canonical \| means \| retires \| notes`) from `terms`. |
| `vocab table --check file` | Exits 0 when the vocabulary table in `file` matches the config; exits 1 naming the first differing row, a missing table included. Ignores vocabulary-shaped tables in fenced or indented code. |
| `vocab table --write file` | Replaces the vocabulary table block in `file` from config; other prose, tables and code examples are untouched, line endings are preserved, and the write is atomic. Errors if no vocabulary table exists. |
| `vocab spread <word\|phrase>... [--config file] [--json]` | Counts each query across the tree, case-insensitive, whole-term, with its derived plural, grouped by top-level directory (`(root)` for root files). Skips `.git`, `node_modules`, `dist`, `build`, `.cache`, `.next`, `.astro`, `coverage`, binary files (NUL byte or invalid UTF-8), and config `exclude`. Works without a config. |
| `vocab view [--config file] [--layout treemap\|pack\|bars\|heatmap] [--by term\|group\|retired] [--out file] [--json]` | Prints a self-contained, offline HTML page of the vocabulary (inline CSS/SVG, no scripts); `--out` writes it atomically and `--json` prints the derived model. Corpus-scoped like `check`. Offline. |
| `vocab synonyms <word> [--limit 1-100] [--json]` | Datamuse synonyms (`rel_syn`), one word per line. Network. |
| `vocab neighbours "<phrase>" [--limit 1-100] [--json]` | Datamuse words with similar meaning (`ml`), one word per line. Network. |
| `vocab help` | Usage. |

## Flags and exit codes

- Flags accept `--flag value` or `--flag=value`.
- Flags not valid for the chosen command and extra positionals are rejected.
- Exit codes: `0` success, `1` findings, validation errors, lookup failures or usage errors.

## `spread` versus `view`

Both commands count words, but they answer different questions:

- **`vocab spread`** measures how widely a word has spread across the whole tree, with its derived
  plural, grouped by top-level directory. It has no `corpus` filter, ignores `allow` entries and
  works without a config. Use it before and after a sweep.
- **`vocab view`** counts only what the gate governs: the config `corpus` minus `exclude`, with
  allow coverage applied. A retired occurrence inside an allow match is **kept**; anything
  uncovered is **drift**. Use it to see the standard the check enforces.

Yazi's retired *directory* is 30 in corpus scope and 55 whole-tree; Twenty's *account* is 2 in
corpus scope and 10 before the sweep tree-wide. Both are correct for their question.

## Viewing the vocabulary

`vocab view` prints one self-contained HTML page to stdout, or writes it atomically with `--out`:

```sh
vocab view --out vocab-view.html
vocab view --layout pack --out pack.html
vocab view --layout heatmap --out map.html
vocab view --layout bars
```

- **Layouts:** `treemap` (default) splits term blocks into directory groups; `pack` is nested
  circle packing; `bars` ranks terms with canonical, kept-by-allow and drift segments; `heatmap`
  shows terms × directory groups. `--by term|group|retired` applies to `treemap` and `pack` only.
- **`--json`** prints the derived model (`scope`, `grouping`, `terms`, `allow`) instead of HTML.

Read the counts, kept versus drift and the scope in [Viewing the vocabulary](../view/).

## Naming aids

`synonyms` and `neighbours` are naming aids, never gate inputs: Datamuse knows general English and
none of your project's senses. Use them when choosing a canonical word to spot collisions — looking
up `template design artifact` returns `model`, `mold`, `specimen`, which may be words your project
already uses for something else. Network failures (including malformed responses) exit 1 with an
error naming the query.
