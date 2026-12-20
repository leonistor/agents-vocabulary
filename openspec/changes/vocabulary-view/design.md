# Design

## Context

See `proposal.md` for why and the capability specs for required behaviour. The 2026-12-20 review
of `docs/research/2026-12-20-vocabulary-visualization.md` fixed the picks: treemap, circle
packing, stacked bars, heatmap, `d3-hierarchy`, and an optional skill. The existing CLI has five
commands (`check`, `table`, `spread`, `synonyms`, `neighbours`), a zero-runtime-dependency
convention in `AGENTS.md` / README / `openspec/config.yaml`, a committed `dist/` build, and an
exact tarball allowlist in `scripts/release.ts`. `readCorpus` reads the gate's corpus;
`patterns.ts` owns boundary, plural and allow matching; `cli.ts` has strict per-command flag
validation and atomic writes for `table --write`.

## Goals / Non-Goals

**Goals:**
- One derived model shared by `--json` and every layout, with counts that cannot disagree with
  the gate.
- Four layouts with distinct jobs: treemap (default), circle packing (secondary), stacked bars
  (exact status comparison) and heatmap (term × group).
- A single self-contained HTML page per invocation: inline CSS/SVG, native tooltips, legend, data
  table and notes, deterministic and offline.
- One pinned runtime dependency (`d3-hierarchy`) with the policy wording, lockfile, tests and
  release allowlist updated together.
- An optional `skills/vocab-view/SKILL.md`; the command and skill never gate anything.

**Non-Goals:**
- Sunburst, icicle, radial tree, word cloud, pie, Sankey or force-directed layouts (rejected in
  review or research).
- New config fields, inferred hierarchies between canonical terms, co-occurrence, tree scope,
  `--diff` before/after, interactive drill-down, Mermaid output or a font-measuring dependency.
- Changing `readCorpus` walk performance or the existing commands' behaviour.

## Decisions

- **D1 — runtime dependency: `d3-hierarchy@3.1.3`, exact pin.** Chosen in review over Option A
  (in-repo tiling plus an attributed pack port) because the feature will evolve and the engine is
  mature, tiny and deterministic: zero transitive deps, 14.7 KB minified / 36 KB ESM, ISC,
  released 2026-11-03, coordinate-only output. `treemap().tile(treemapSquarify)` with a
  `paddingTop` function draws term headers; `pack()` gives nested circle packing. ECharts,
  Plotly, Chart.js, Highcharts, Nivo/visx and Observable Plot were rejected in the research for
  size, browser/React coupling, licence or missing circle packing. Justification for the project's
  rule: one exact-pinned, zero-transitive-dependency package, an order of magnitude smaller than
  any browser chart suite, supplies two algorithms the new capability needs without adding a
  rendering runtime. Update `AGENTS.md`, README lines about "zero runtime dependencies" and
  `openspec/config.yaml`'s context and design rule to say one pinned runtime dependency exists and
  any further one must be justified; `test/package.test.ts` asserts the exact dependency map.
- **D2 — CLI surface.** `vocab view` with `--config`, `--layout treemap|pack|bars|heatmap`,
  `--by term|group|retired`, `--out` and `--json`; defaults treemap/term. HTML goes to stdout;
  `--out` reuses the atomic temp-file+rename pattern. `--by` is rejected for bars and heatmap.
  Corpus scope only in v1; no `--depth`, `--scope`, `--open` or `--format` flags. The command is
  additive and never called by check, table, CI or a guard. Alternative names (`map`, `chart`)
  rejected: `map` suggests spatial mapping, `chart`/`graph` are overloaded.
- **D3 — shared matching and derived model.** Factor the retired-match/allow-range logic in
  `src/patterns.ts` so `checkVocabulary` and the new `src/view/model.ts` consume one matcher:
  retired matches carry term index, phrase and `covered` (inside an allow match), and allow
  entries carry their matches and linked retired phrases (matched with the gate's retired rules).
  `mentions = canonical + retired`; retired splits into `kept` and `drift`; a parity test asserts
  `sum(drift) === hits.length`. The model adds scope totals (`files`, `words`, `bytes`, `mentions`),
  grouping prefix, terms with per-retired-phrase and per-group counts, allow entries, and lists
  zero-mention terms and unlinked allow entries. No new config fields. `readCorpus` is reused as
  is; its full-tree walk (which can visit `node_modules` on some checkouts) is existing behaviour
  and not changed here.
- **D4 — grouping, ordering and colours.** Group key = directory segments after stripping the
  directory prefix shared by every corpus file, first remaining segment; files with none are
  `(root)`. Per term, only groups with mentions; sorted by mentions descending then label by code
  unit; at most 16 named groups per parent, the rest folded into `other` with summed counts. Terms
  sorted by mentions descending then canonical code unit for positions; colours assigned from a
  16-colour Okabe-Ito-style palette by config order (cycling beyond 16, labels still identify
  cells). No locale sorting, clock or randomness.
- **D5 — layouts and rendering.** `src/view/layout.ts` builds d3 hierarchies and treemap/pack
  coordinates; bars and heatmap are plain calculations. `src/view/render.ts` emits SVG strings and
  the HTML document. Every page contains the selected chart, a header with corpus scope and
  totals, a legend (canonical / kept by allow / drift), a visible data table and notes for
  zero-mention terms and unlinked allows; hierarchical pages also include the bars chart. SVG
  nodes carry `<title>` tooltips; the chart has `role="img"` and `<desc>`; text contrast follows
  luminance; status is not colour-only. Labels truncate by a conservative character-width
  estimate and small cells show the count; the table is the source of truth. `--by retired` gives
  each term a header block plus canonical / kept / drift cells (the prototype's unlabelled
  retired treemap was rejected). Sunburst and icicle were prototyped and dropped: poor static
  labels and unclear hierarchy; the radial tree was cluttered and dropped too.
- **D6 — HTML and `--out`.** One template: doctype, inline `<style>`, system font stack, no
  `<script>`, no external `src`/`href`, inline `<svg>` and `<table>`. `--out` writes atomically
  with `randomBytes` temp name like the existing table writer; output content itself has no
  clock, random id or timestamp. Zero mentions renders a page stating so; config/corpus errors
  keep the existing `VocabError` exit-1 path.
- **D7 — optional skill.** Add `skills/vocab-view/SKILL.md` as a copy-only portable skill
  (`name: vocab-view`, trigger description, ~40 lines): when to use, the command, how to read
  scope/kept/drift/zero-count notes/layout choice, and boundaries (offline, read-only, never gate
  evidence, hand-edit config only through `vocab-maintenance`). `skills/vocab-maintenance` stays
  maintenance-only with a one-line pointer; `docs/agents.md` lists both optional skills. It is not
  in `package.json` `files` or the release allowlist, matching `vocab-maintenance`. The global
  `~/.config/opencode/skills/vocab` skill is updated in the config repo later, not here.
- **D8 — packaging and release.** New `src/view/**` compiles to `dist/src/view/*.js`; commit the
  rebuilt `dist/` and add the new files to `EXPECTED_FILES` in `scripts/release.ts` (and tests).
  `package.json` adds `"dependencies": { "d3-hierarchy": "3.1.3" }`; `bun.lock` updates; the
  `!docs/research/assets` exclusion added with the research commit keeps prototype screenshots
  out of the tarball. The release gate's install smoke test installs the tarball, which npm
  resolves with `d3-hierarchy`; no new network access exists in the CLI itself.

## Risks / Trade-offs

- [Label fit differs with system fonts] → conservative truncation plus `<title>` tooltips and a
  visible data table; no font measuring dependency is added.
- [Readers confuse corpus-scoped view counts with whole-tree `spread` or "retired = failure"] →
  the page header states the scope, the legend names kept-by-allow versus drift, docs/method.md
  and README repeat the distinction, and `--json` exposes the same numbers as the table.
- [Dependency policy change is wider than one package] → update AGENTS.md, README and
  `openspec/config.yaml` together, pin `d3-hierarchy` exactly, and assert the exact dependency map
  in `test/package.test.ts`; zero transitive deps limits install surface.
- [`view` breaks Node portability or offline determinism] → pure ESM with no Bun or network APIs;
  tests run `view` without Bun and compare compiled/source output; the runtime-portability delta
  requires it.
- [Large vocabularies or corpora produce unreadable charts] → top-16 group folding, zero-mention
  notes, small-cell count-only labels, data table as source of truth; group folding and column
  tuning can follow more examples.
- [Optional skill drifts from CLI flags] → the skill points to `vocab view --help` and README
  rather than listing every flag; verify its commands against `vocab help` in tasks.
- [Release gate forgets new dist files] → tasks include updating `EXPECTED_FILES`, rebuilding
  `dist/`, and running `bun run release:check` on the clean tree.
