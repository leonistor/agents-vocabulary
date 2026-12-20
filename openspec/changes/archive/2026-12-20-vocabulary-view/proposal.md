# Proposal

## Why

`vocabulary.json` and its generated table say which word is canonical and what it retires, but not
how the standard sits in the corpus: which terms dominate, which directories they live in, or how
many retired occurrences are kept by allow entries versus drifting. The research note
[`docs/research/2026-12-20-vocabulary-visualization.md`](../../../docs/research/2026-12-20-vocabulary-visualization.md)
prototyped the layouts on the nine public demo repositories, `servers` and `siterr`, and the
2026-12-20 review settled the picks: treemap, circle packing, stacked bars, heatmap,
`d3-hierarchy`, and an optional skill.

## What Changes

- Add `vocab view [--config <file>] [--layout treemap|pack|bars|heatmap] [--by term|group|retired]
  [--out <file>] [--json]`. It derives a read-only model from `vocabulary.json` and the config's
  corpus, then prints a self-contained offline HTML page to stdout (or writes `--out` atomically).
  It is never a gate input.
- Default layout is a treemap of term → directory group; `pack` is circle packing; `bars` stacks
  canonical / kept retired / drift per term; `heatmap` is term × group. `--by term|group|retired`
  applies to treemap and pack only; `--json` prints the derived model.
- Counts reuse the gate's matcher: Unicode whole-term boundaries, derived plurals, longest retired
  phrase and allow-range coverage. Kept retired occurrences are shown separately from drift;
  zero-mention terms and unlinked allow entries are listed; no config fields are added.
- Add `d3-hierarchy@3.1.3` as the single runtime dependency (exact pin, zero transitive deps) for
  treemap and circle packing; update the zero-dependency wording in README, `AGENTS.md` and
  `openspec/config.yaml`, and extend the release file allowlist for the new compiled modules.
- Add an optional `skills/vocab-view/SKILL.md` (copy-only, separate from `vocab-maintenance`, not
  in the npm package or any guard), and list it in `docs/agents.md`. Update README,
  `docs/method.md` and CHANGELOG.
- Modify `runtime-portability` so `view` is covered by Node execution and offline determinism.

Out of scope: sunburst, icicle and radial-tree layouts (rejected in review); word cloud, pie,
Sankey and force graphs; new config fields or inferred concept hierarchies; whole-tree or
`spread` scope; before/after `--diff`; interactive drill-down; Mermaid output; co-occurrence; and
any runtime dependency other than `d3-hierarchy`.

## Capabilities

### New Capabilities

- `vocabulary-view`: an offline, deterministic `vocab view` that derives a corpus-scoped analysis
  from `vocabulary.json` and renders self-contained HTML/SVG — treemap, circle packing, stacked
  bars and heatmap — without gating.

### Modified Capabilities

- `runtime-portability`: `view` joins the commands proven to run under Node without Bun, and
  offline determinism now names `view` alongside `check`, `table` and `spread`.

## Impact

New `src/view/` modules (model, layout, render) and a `view` command in `src/cli.ts`; a shared
matcher in `src/patterns.ts`; `package.json`/`bun.lock` add `d3-hierarchy@3.1.3`; `scripts/release.ts`
allowlist plus new compiled `dist/src/view/*.js`; new tests; `README.md`, `AGENTS.md`,
`openspec/config.yaml`, `docs/method.md`, `docs/agents.md`, `CHANGELOG.md`; new optional
`skills/vocab-view/SKILL.md`.

Existing commands, config schema and generated tables are unchanged.
