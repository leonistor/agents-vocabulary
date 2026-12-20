---
name: vocab-view
description: Show a project's vocabulary as a read-only picture. Use when someone asks what a vocabulary.json looks like, where its terms spread across the corpus, which retired senses are kept by allow entries versus drifting, or wants a visual review artifact; never use the picture as a gate result.
license: MIT
---

# Vocab view

`vocab view` derives a read-only model from a project's `vocabulary.json` and its corpus, then
prints one self-contained, offline HTML page (inline CSS/SVG, no scripts, no network) or the raw
model with `--json`. It is an optional explanation aid, not a gate.

Run `vocab` from `PATH`. If the command is missing, ask the user to install it
(`npm install -g agents-vocabulary`, Node ≥ 20.18) rather than substituting a checkout path.

## Run it

```sh
vocab view [--config <file>] [--layout treemap|pack|bars|heatmap]
           [--by term|group|retired] [--out <file>] [--json]
```

- Defaults are `--layout treemap --by term`. Write a page with `vocab view --out view.html`, or
  print the derived model with `vocab view --json`.
- `--by term|group|retired` applies only to `treemap` and `pack`; `bars` and `heatmap` reject it.
- `--layout treemap`: terms subdivided by directory group (default); `--by group` flips it and
  `--by retired` splits each term into canonical, kept and drift occurrences.
- `--layout pack`: nested circles sized by the same measurements — good for a quick cluster
  impression, with fewer labels than the treemap.
- `--layout bars`: ranked terms stacked by canonical, kept-by-allow and drift — use this for
  exact comparisons and status questions.
- `--layout heatmap`: terms × directory groups, for multi-term vocabularies.

## Read the page

- **Scope is the config corpus** (`corpus` minus `exclude`, the same files `vocab check` reads),
  not the whole-tree `vocab spread` measure. The header states files, words and totals.
- **Kept is not drift.** Retired occurrences covered by an allow entry are `kept`; uncovered ones
  are `drift`. A finished sweep can still show retired counts: look at drift, not the retired sum.
- **Notes matter.** Declared terms with no mentions and allow entries with no retired phrase are
  listed below the chart and are never drawn as fake area.
- **The table is the source of truth for numbers.** Bars and the visible data table carry exact
  counts; small cells may show only a count and rely on hover `<title>` for the full context.
- **Groups:** the shared directory prefix of the corpus files is stripped, the next segment is the
  group (`(root)` for root files), the 16 largest groups per term stay and the rest fold into
  `other`. Term colours follow config term order; ties sort by code unit.
- **No mentions** is not an error: a valid corpus with zero matches renders a page saying so and
  lists the declared terms, exit 0.

## Boundaries

- Never use the map as evidence for `vocab check` or `vocab table --check`; those remain the gate.
- Never edit `vocabulary.json`, the generated table or the corpus from a picture. Changing the
  standard or adding an allow entry with a reason belongs to the `vocab-maintenance` skill.
- The command is offline, deterministic and read-only; `--out` is the only file it writes.
- The page needs no JavaScript or network; open the HTML file directly in a browser.

See the `agents-vocabulary` repository's `README.md` and `docs/method.md` for the config schema
and the method.
