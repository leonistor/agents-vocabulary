---
title: Config
description: "vocabulary.json: corpus globs, terms, retirements, reasoned allow entries and how matching works."
---

One file at the project root, or pass `--config <file>`; its directory is the project root unless
`root` says otherwise.

```json
{
  "corpus": ["openspec/**/*.md"],
  "exclude": ["openspec/changes/archive/**"],
  "terms": [
    {
      "canonical": "mold",
      "means": "the design-authoring unit: molds/<name>/",
      "retires": ["theme", "design package", "template"],
      "notes": "records keep their words"
    },
    {
      "canonical": "view",
      "means": "a mapping's renderer for one realm page"
    }
  ],
  "allow": [
    {
      "phrase": "not from a template literal",
      "reason": "JavaScript term, not the retired design concept"
    }
  ]
}
```

## Fields

- **`corpus`** — globs read by `vocab check`. A run that matches no files is an error, not a
  pass.
- **`exclude`** — globs removed from the corpus and from `vocab spread`. Keep the contract file
  that carries the generated table out of `corpus` — the table names the retired words — and let
  `vocab table --check` guard it. `vocab spread` has no `corpus` filter and does not subtract
  allow entries, so repeat the corpus exclusions in `exclude` when comparing before and after.
- **`root`** — optional; relative to the config file (default: the config's directory).
- **`terms[]`** — `canonical` (required), `means`, `retires`, `notes` (optional). A `retires`
  entry is a singular word or a short phrase; the check also matches the plural of its last word
  by suffix rule (`box` → `boxes`, `story` → `stories`, `template` → `templates`). List irregular
  plurals (`analysis`, `analyses`) explicitly.
- **`allow[]`** — `phrase` and a required `reason`. An entry permits only that boundary-delimited
  phrase (case-insensitive, whitespace runs loosened) and **must match at least once**; a stale
  entry fails the check.

## Matching

- Matching is case-insensitive and Unicode-aware on whole terms, so `café`, `C++` and accented
  suffixes work; `cat` does not match inside `caté`.
- Overlapping retired phrases report the longest match.
- `vocab check` scans the configured corpus minus `exclude`; `vocab view` derives its counts from
  the same scope, while `vocab spread` counts the whole tree and ignores allow entries.
- Whole-word matching does not see identifiers: camelCase and snake_case names such as
  `ExcalidrawElement` or `Match::Whitelist` are outside `vocab check`.

## Validation

Validation is closed-world. Each of these fails:

- an unknown key;
- a duplicate canonical term or a duplicate retired phrase;
- a retired phrase equal to a canonical term;
- a blank `allow` reason;
- a stale `allow` entry that matches nothing in the corpus;
- an empty corpus;
- CR/LF inside table cells.

`means`, `notes` and `retires` are trimmed.

## A tiny runnable example

[`examples/demo/`](https://github.com/leonistor/agents-vocabulary/tree/main/examples/demo)
is a complete fixture: four terms (**blueprint**, **mold**, **specimen**, **view**) with one allow
entry, a sample contract under `openspec/` and the generated table in `AGENTS.md`.
