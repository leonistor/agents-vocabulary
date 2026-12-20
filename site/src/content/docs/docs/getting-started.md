---
title: Getting started
description: Install agents-vocabulary, write one vocabulary.json, generate the AGENTS.md table and add the guard.
---

The split is simple: **`vocabulary.json` is the standard**, the generated table in the file your
agent loads is the **contract**, and two commands in your test suite or CI are the
**enforcement**. Instruction files are advice; a check that fails is what actually keeps words
true.

## Requirements

- [Node](https://nodejs.org) ≥ 20.18 for the published CLI. Bun is only a development tool
  (`bun:test`, `bun run`), not a requirement for users.
- One runtime dependency, `d3-hierarchy` (exact-pinned, zero transitive dependencies), used by
  `vocab view`. The published JavaScript is built from `src/` with `bun run build`.

## Install

From npm — the CLI command is `vocab`:

```sh
npm install -g agents-vocabulary
vocab check
```

From this repository:

```sh
bun install
bun run build     # regenerate dist/ from src/
bun run vocab <command>
```

The package is published as `agents-vocabulary` with a `node` shebang and compiled JavaScript in
`dist/`.

## Quick start

### 1. Write the standard in one config

Create `vocabulary.json` at the project root. Declare your canonical terms, what they mean, the
words they retire, and any exception with a reason:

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

The full schema and matching rules are in [Config](../config/).

### 2. Generate the table into the file your agents load

Add a `## Vocabulary` heading to `AGENTS.md` (or the instruction file your agent reads), paste
the output of `vocab table` under it once, then let `--write` maintain it:

```sh
vocab table
vocab table --write AGENTS.md
```

Keep the file holding the table out of the config's `corpus` — the table names every retired
word. `vocab table --check AGENTS.md` guards it instead.

### 3. Gate it in your test suite or CI

```sh
vocab check
vocab table --check AGENTS.md
```

`vocab check` exits `1` on a retired word in the corpus or a stale allow entry and prints
`path:line: word` per hit. `vocab table --check` exits `1` when the table differs from the config.

Both commands are offline and deterministic: run them on every change.

### 4. Measure the sweep, then see the map

```sh
vocab spread account deal
vocab view --out vocab-view.html
```

`vocab spread` counts each term across the tree before and after a sweep; `vocab view` draws the
vocabulary from one corpus-scoped pass in four layouts. See [Commands](../commands/) and
[Viewing the vocabulary](../view/).

## Next steps

- [The method](../method/) — when to use it, the sweep order, packaging and traps.
- [Using vocab with agents](../agents/) — per-agent setup notes and the optional skills.
- [Real glossaries](../examples/) — six committed vocabularies to compare against.
