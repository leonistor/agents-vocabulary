# Vocabulary visuals — library research and implementation options

Date: 2026-12-20. Status: research only — no dependency, command or config changed yet. Revised
after review (2026-12-20): Option B chosen (`d3-hierarchy`), sunburst and icicle rejected, heatmap
kept, an optional view skill proposed. A scratch prototype (outside the repo) built the derived
data model and rendered each layout for the nine `~/work/vocab-demo` repositories,
`~/work/servers`, `~/work/siterr`, the repo's examples and a reconstructed pre-sweep Twenty
checkout. Pictures below are that prototype, not finished UI.

## Short version

- **Feature:** an optional, read-only `vocab view` derives a model from `vocabulary.json` plus the
  corpus and prints a self-contained, offline HTML page (or the derived model with `--json`); no
  new config fields and no gate role.
- **Layouts:** treemap of **term → directory group** (default), circle packing (secondary),
  stacked bars (exact, accessible companion) and a term × group heatmap (kept; fine-tune after
  more examples). Sunburst and icicle were prototyped and rejected in review — sunburst visually
  not suited, icicle makes the hierarchy hard to see; the radial tree stays out.
- **Libraries:** `d3-hierarchy` 3.1.3 (ISC, zero transitive deps, 14.7 KB minified, deterministic
  since 3.1.2) is the only pure-layout candidate and was **chosen**: add it as the single runtime
  dependency. ECharts, Plotly, Highcharts, Chart.js plugins, Nivo/visx and Observable Plot are
  0.5–4.8 MB browser runtimes, React-bound, non-deterministic, or lack circle packing. Mermaid 13
  can render a treemap in docs but none of the other layouts.
- **Skill:** add an **optional** `vocab-view` skill, separate from `vocab-maintenance`, that runs
  the command and explains how to read it; the visual is never a gate input.
- **Scope:** counts what the gate governs (config `corpus` minus `exclude`, allow coverage applied).
  `vocab spread` stays whole-tree; the numbers legitimately differ (e.g. Yazi *directory*: 30 in
  corpus, 55 whole-tree).

## What the demo repositories showed

Model totals in corpus scope. "Mentions" = canonical word + retired words; "kept" = retired
occurrences covered by an allow entry; "drift" = uncovered retired occurrences.

| Repo | Corpus files | Words | Terms | Mentions (canonical + retired) | Kept | Drift | Dir groups with mentions |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `vocab-demo/twenty` | 19 | 10,696 | 2 | 111 (109 + 2) | 2 | 0 | 2 |
| `vocab-demo/yazi` | 1,495 | 331,579 | 1 | 247 (217 + 30) | 30 | 0 | 16 |
| `vocab-demo/ripgrep` | 18 | 21,136 | 2 | 3 (3 + 0) | 0 | 0 | 1 |
| `vocab-demo/fastapi` | 157 | 121,312 | 1 | 394 (390 + 4) | 4 | 0 | 6 |
| `vocab-demo/excalidraw` | 41 | 19,701 | 1 | 225 (222 + 3) | 3 | 0 | 3 |
| `vocab-demo/traefik` | 175 | 273,072 | 2 | 408 (406 + 2) | 2 | 0 | 11 |
| `vocab-demo/servers-fleet` | 36 | 53,821 | 2 | 1,089 (1,004 + 85) | 85 | 0 | 6 |
| `vocab-demo/grimoire` | 456 | 458,047 | 1 | 37 (36 + 1) | 1 | 0 | 5 |
| `vocab-demo/remindit-app-pwa` | 30 | 32,479 | 2 | 24 (7 + 17) | 17 | 0 | 6 |
| `work/servers` | 22 | 32,750 | 5 | 847 (786 + 61) | 61 | 0 | 21 |
| `work/siterr` | 12 | 8,415 | 16 | 349 (344 + 5) | 5 | 0 | 11 |
| Twenty at `d602f55` + final config | 19 | 10,695 | 2 | 117 (96 + 21) | 2 | **19** | 2 |

Observations that shaped the design:

- **Kept and drift must be separate.** Every finished demo has drift 0 but plenty of retired
  occurrences kept by allows (Yazi 30, servers-fleet 85, remindit 17). Painting "retired" as one
  colour would make healthy configs look broken. The reconstructed pre-sweep Twenty shows the
  other case: account 10 = 2 kept + 8 drift, deal 11 = 11 drift — exactly the gate's view.
- **Corpus scope ≠ spread scope.** View counts the gate's corpus while `spread` scans the whole
  tree and ignores allow entries. Yazi's retired *directory* is 30 here and 55 in the public-demo
  record; Twenty's *account* is 2 here and 10 before the sweep tree-wide. Both are correct for
  their question; the view must say which scope it shows.
- **Declared terms can be absent.** `siterr` declares 16 terms; `morphing` and
  `brand kit / layer / site / render` have zero corpus mentions (the latter also has slashes, a
  content question for its owner), and `localization` has a capability folder with no mentions.
  Zero-area nodes would lie; list them below the chart instead.
- **Allow entries can be unlinked.** One `servers-fleet` allow entry (`storefront.example.com`)
  contains no retired phrase. Keep an "unlinked allow" note rather than dropping it.
- **One grouping rule fits all.** Strip the common directory prefix of the corpus files, then
  group by the next directory segment: `openspec/specs/<capability>` in `siterr`/`servers`
  (11–21 groups), `docs/en/docs/<section>` in FastAPI (tutorial, advanced, reference, …),
  `docs/content/<section>` in Traefik, `packages/twenty-docs/<guide>` in Twenty, top-level crates
  in Yazi. Labels stay short and meaningful without config. Depth 2 helps Traefik
  (`reference/routing-configuration` 139 vs `reference/install-configuration` 113) but adds
  `/src` noise in Yazi; keep depth 1 as default and add `--depth` only if asked.
- **Build cost is a non-issue.** Model build was 10–110 ms on the demo clones. `siterr` took
  ~0.7 s only because the existing `readCorpus` walk does not skip `node_modules`; `vocab check`
  pays the same cost. SVG output was 3–36 KB per layout.

## Suggested data model (all derived)

No new config. One analysis pass over the corpus (`readCorpus`) produces the model, and every
layout consumes the same tree plus flat matrix:

```ts
type VocabularyAnalysis = {
  scope: { root: string; files: number; words: number; bytes: number; mentions: number };
  grouping: { prefix: string; depth: number };
  terms: Array<{
    canonical: string; means?: string; notes?: string;
    canonicalCount: number;
    retired: Array<{ phrase: string; count: number; kept: number; drift: number; files: number }>;
    mentions: number; files: number;
    groups: Array<{ label: string; mentions: number; canonical: number; kept: number; drift: number; files: number }>;
    allow: Array<{ phrase: string; reason: string; matches: number }>;
  }>;
  allow: Array<{ phrase: string; reason: string; matches: number; terms: string[] }>; // terms may be []
};
```

Rules to keep the picture true to the gate:

- **Reuse the gate's matching, not a copy.** Use `phraseSource` + `boundedSource` for canonical
  and retired phrases (Unicode-aware, whole-term, case-insensitive, derived plural), the same
  longest-phrase-first retired regex, and the same allow range containment as `checkVocabulary`.
  Best refactor: have `patterns.ts` expose one matcher returning matched ranges with
  `{ term, phrase, covered }`, and let both `check` and `view` consume it. A test should assert
  `sum(drift) === hits.length` on fixtures, so the two commands cannot drift apart.
- **Counts are mentions, not prose words.** One mention = one boundary match; canonical and
  retired counts are separate so status can be shown; `mentions = canonical + retired`.
  Density (`mentions per 1,000 words`) can go in the header; it is a stat, not an area.
- **Hierarchy sources already exist.** Three trees cover every tested layout:
  1. `term → group` (default): term totals split by directory group — best general picture.
  2. `group → term`: what vocabulary each capability/section uses — good when several terms share
     a corpus (servers, siterr, traefik).
  3. `term → canonical / each retired phrase (kept or drift)`: cluster anatomy; answers "why is
     this old word still here?"
  An allow phrase links to each retired phrase it contains (matched with the same bounded
  pattern); it can cover several retired words (e.g. servers' guard-listing entry), and an
  unlinked entry is listed separately.
- **Do not infer hierarchy between canonical terms.** Measuring mentions of canonical terms
  inside other terms' `means`/`notes` fires on 3 of 5 terms in `servers` (some useful like
  `subject` naming its umbrella, some incidental like `app` inside `stack`'s definition) and 13
  of 16 term definitions in `siterr` name another canonical term (33 mentions, including mutual
  references) — it is prose, not a taxonomy. If a conceptual
  hierarchy is ever needed, add an explicit optional `group` field as its own change.
- **Co-occurrence is derivable but not needed for v1.** Per-file presence pairs exist (e.g. siterr
  `mapping | mold` 5 files; traefik's two configurations share 31 files) but a co-occurrence graph
  would be a separate exploration view, not part of the first cut.
- **Before/after cannot come from one tree.** The Twenty pre-sweep case was reconstructed from
  `d602f55`; `spread` and the research record remain the before/after tool until a `--diff <ref>`
  style feature is designed separately.
- **Grouping and folding.** Group key = directory segments after the corpus-wide common prefix, at
  `--depth` (default 1); files with no remaining directory become `(root)`; groups with zero
  mentions are omitted from charts but count in the corpus summary; at most 16 groups per
  parent, the rest folded into `other (k groups)` sorted last. Ties break by code unit, never by
  locale, so output is byte-identical across machines.
- **Stable colours by config order**, not by rank; sorting affects position only.

## Layouts tested

Screenshots are the scratch prototype at 1100 px (`rsvg-convert` from its SVG); prototype label
fits use a character-width estimate, so treat counts as orders of magnitude.

### Treemap — recommended default

![siterr treemap, term to group](assets/2026-12-20-vocabulary-view/siterr-treemap.png)

*siterr: 14 of 16 terms have mentions (50 leaf cells); mold/mapping/realm/view carry the mass,
and the capability names on each cell are the group keys.*

Other examples: [servers](assets/2026-12-20-vocabulary-view/servers-treemap.png) (5 terms × 21
capabilities), [traefik](assets/2026-12-20-vocabulary-view/traefik-treemap.png) (2 terms ×
11 groups), [yazi](assets/2026-12-20-vocabulary-view/yazi-treemap.png) (1 term × 16 crates).
Text was drawn on 49/50 leaves for siterr, 41/50 for servers, 17/18 for Traefik (larger cells
show name + mentions + files; small cells show the count only). SVG size 3–22 KB.

- **Best at:** proportions and hierarchy together, with the most usable labels of any hierarchical
  layout. Squarified tiling keeps cells readable.
- **Watch:** per-term header bars use d3's `paddingTop` function (dispatched on the term node);
  a single-term vocabulary is effectively a directory map (useful, but say "folder lives here",
  not "vocabulary compare"); terms with < ~2% share become unlabeled slivers.
- **Modes:** `--by term` (term → group), `--by group` (group → term), `--by retired` only makes
  sense with a legend for canonical/kept/drift; the prototype's retired treemap lacked term
  headers and read poorly, so either give each term a header block or use bars for that question.

### Circle packing — secondary view

![siterr circle packing](assets/2026-12-20-vocabulary-view/siterr-pack.png)

*siterr: parent circles carry term names; leaf circles mostly fit only their count (look at the
size of the labels versus circles).*

- **Best at:** a quick cluster impression and "which terms are big"; containment shows hierarchy
  differently from rectangles. The empty space is honest about wasted packing area.
- **Watch:** leaf names rarely fit; comparisons are by area (harder to judge than treemap length);
  in siterr's 50 leaves the prototype still drew a value in most circles (many only the count),
  so hover titles or the legend/table beside it are needed. Works nicely for the small
  `term → retired` anatomy (e.g. two/three circles per term).
- **Size:** 3–18 KB.

### Stacked bars — exact, accessible companion

![pre-sweep Twenty bars](assets/2026-12-20-vocabulary-view/twenty-before-bars.png)

*Pre-sweep Twenty: canonical solid, kept retired light, drift red. The post-sweep repos show the
same chart with drift absent and a small kept segment where allows apply —
[see siterr's 14 active terms](assets/2026-12-20-vocabulary-view/siterr-bars.png).*

- **Best at:** exact comparison between terms and the canonical/kept/drift split; always fits
  labels; trivial SVG and an easy table fallback for screen readers. Ship it inside every HTML
  page as the data appendix (or as `--layout bars`). Sort descending by mentions (ties by code
  unit). **Size:** 1–7 KB.

### Heatmap — term × group matrix

![siterr heatmap](assets/2026-12-20-vocabulary-view/siterr-heatmap.png)

- **Best at:** multi-term corpora (servers, siterr): one glance shows which capability uses which
  terms. Cells show values where width allows; darkening is per-term colour with opacity, so
  rows stay identifiable. Sort rows and columns by total.
- **Kept after review:** adds more value than the radial alternatives; the exact column labels,
  rotation and fold threshold should be fine-tuned once more example configs exist (the
  prototype folded >14 columns into `other`). 1–2 term vocabularies do not need it. **Size:**
  5–36 KB.

### Considered and rejected after review

- **Sunburst** — prototyped (term → group rings): rejected as visually not suited; static labels
  fit only 5 of 50 siterr leaves and radial slices read poorly for these short vocabularies.
- **Icicle** — prototyped (two-row partition): rejected because the hierarchy was not evident in
  compressed, truncated rows; the treemap already carries parent/child structure more clearly.
- **Radial tree** — cluttered even at 16 terms/21 leaves (`siterr`) and 51 leaves
  (`servers-fleet`), with overlapping labels and no area encoding; a sorted table is clearer.
- **Word cloud**, pie/donut, Sankey (no flow semantics), force-directed graph (co-occurrence is
  not the standard) and Voronoi treemap (harder tiling for no gain) stay rejected.
- Interactive drill-down is a reasonable later enhancement; static SVG with native `<title>`
  tooltips already satisfies the offline, deterministic artifact.

## Library research

Versions and sizes are the npm registry / jsDelivr state on 2026-12-20.

| Candidate | Version | License | Runtime deps | Size | Layouts | Fit |
| --- | --- | --- | --- | --- | --- | --- |
| **d3-hierarchy** | 3.1.3 | ISC | 0 | 14.7 KB min; 36 KB ESM; 105 KB unpacked | treemap (squarify/binary/dice/slice/resquarify), pack (packSiblings, packEnclose), partition, tree, cluster | **only serious layout library:** coordinate-only output, deterministic since 3.1.2, no DOM; used by Observable and Mermaid's treemap port |
| d3 | 7.9.2 | ISC | 30 packages | 881 KB unpacked | all of the above plus scales/shape/DOM | overkill; import `d3-hierarchy` if any D3 is used |
| ECharts | 6.1.0 | Apache-2.0 | tslib, zrender | 1.12 MB min (full); 500 KB simple; 60 MB unpacked | treemap, sunburst, tree, graph; circle packing only via community extension (0.1.0, 620 KB unpacked) | interactive browser runtime with canvas/SVG + animation defaults; 60 MB unpacked is heavy for a static page |
| Plotly.js | 4.3.1 | MIT | many (maplibre-gl, regl, d3 forks, …) | 4.82 MB min full; 1.19 MB basic | treemap, sunburst; no circle packing | far too heavy for a CLI page |
| Highcharts | 13.1.1 | commercial (highcharts.com/license) | 0 | 73 MB unpacked | treemap, sunburst, packed bubble | license incompatible with this MIT package |
| Chart.js + plugins | 4.6.3 + treemap 5.0.2 + circlepack 1.0.1 | MIT | chart.js ≥4 | 660 KB unpacked; treemap plugin 21 KB min; circlepack new Nov 2026 | treemap, circlepack; no built-in sunburst | canvas + plugin ecosystem; still much heavier than static SVG; circlepack plugin is brand new |
| Nivo / visx | 0.99.0 (May 2025) | MIT | React, d3-hierarchy, lodash, react-spring (Nivo); React (visx) | 200 KB+ per package | treemap, circle packing, sunburst | React UI components, not a CLI renderer |
| Observable Plot | 0.6.19 | ISC | d3 ^7.9.2, isoformat, interval-tree-1d | 1.74 MB unpacked | none of treemap/circle pack in 0.6.19 (marks are scatter/line/bar/text…) | not applicable |
| Mermaid | 13.0.0 | MIT | large diagram package set | 2.66 MB min | `treemap` (alias `treemap-beta`), squarify ported from d3-hierarchy | good optional **documentation** output only; beta syntax; needs a Mermaid-capable host; no circle packing or sunburst |
| squarify | 1.1.0 (2022) | MIT | 0 | 78 KB unpacked | treemap only | tiny, but strict pre-sorted/sum-equal input and stale; confirms squarify is small enough to own |
| treemap-heatmap | 1.1.0 (Oct 2026) | MIT | 0 | 180 KB unpacked | treemap only (browser DOM engine, resquarify, colour) | DOM-bound, no pack/sunburst; not a CLI library |
| @mtillmann/circlepacker | 0.3.0 (Nov 2026) | MIT | 0 | 52 KB unpacked | circle packing over a bitmap | uses `Math.random()` and is not hierarchical; fails determinism |
| circlepack-chart / circlepacker / @visa/circle-packing / @echarts-extension/circle-packing | 1.10.4 / 2.1.0 / 8.1.0 / 0.1.0 | MIT / MIT / custom / MIT | d3 stacks / varied / many / layout-core | 0.6–37 MB unpacked | circle packing | browser components, age/licence/weight; none fits an offline CLI |

**What this means**

- No single library covers treemap + circle packing + bars + heatmap without a big runtime; the
  browser suites are tens to hundreds of times larger (ECharts is ~76× and Plotly's full build
  ~328× d3-hierarchy's 14.7 KB min) and still miss pieces (circle packing is an extension or new
  plugin nearly everywhere).
- `d3-hierarchy` alone is genuinely small and well-tested; its API gives exactly the coordinates
  we need for treemap and circle packing and adds no rendering opinions. **Chosen after review:**
  this feature will evolve, so take the maintained layout engine as the one runtime dependency.
- Everything else the feature needs — SVG labels, bars, heatmap, data table, page CSS — is a few
  dozen lines each and has no library worth adding.

## Dependency decision (2026-12-20 review)

**Chosen: Option B — add `d3-hierarchy@3.1.3` as the single runtime dependency.**

- Exact pin (matching the repo's pinned dev-dependency style), zero transitive dependencies,
  14.7 KB minified (36 KB ESM), ISC, deterministic since 3.1.2, released 2026-11-03, maintained
  by Bostock's D3 organisation. The feature will evolve, so a maintained treemap/pack layout
  engine is worth the dependency; `treemap().tile(treemapSquarify)` (with `paddingTop` for term
  headers) and `pack()` replace hand-written tiling/enclosure code and its test burden.
- **Changes it forces:** `package.json` `dependencies: { "d3-hierarchy": "3.1.3" }` and
  `bun.lock`; the "zero runtime dependencies" wording in `AGENTS.md` (line 13), `README.md`
  (lines 27 and 161) and `openspec/config.yaml` (context and the `design` rule "the project has
  none"); a dependency assertion in `test/package.test.ts`; new `dist/src/view/*.js` entries in
  `scripts/release.ts` `EXPECTED_FILES` (and its test); and an `[Unreleased]` CHANGELOG entry.
  The tarball itself still ships only our files — npm installs `d3-hierarchy` as a dependency.
- **Not chosen:** Option A (own squarified treemap and an attributed port of the ISC pack
  routines) — kept as the fallback only if the dependency policy changes back; it would carry
  layout risk for no size gain worth the code.
- **Optional later extra:** `vocab view --format mermaid` emitting a `treemap` fence for docs
  hosts that render Mermaid 13 (beta syntax; no circle packing), not part of this feature.
- Do not bundle ECharts/Plotly/Chart.js into generated pages: 0.5–4.8 MB of runtime with data
  shaping still needed; CDN loading would break the offline guarantee.

## Suggested implementation

### CLI

```text
vocab view [--config <file>] [--layout treemap|pack|bars|heatmap]
           [--by term|group|retired] [--out <file>] [--json]
```

- Defaults: `--layout treemap --by term`; write HTML to stdout (pipeable, like `vocab table`).
  `--out file` writes atomically (reuse the table's temp-file+rename approach) and prints nothing
  else; `--json` prints `VocabularyAnalysis` for tests/tools. `--by term|group|retired` applies
  to the hierarchical layouts (`treemap`, `pack`; `retired` = term → canonical/kept/drift);
  `bars` and `heatmap` reject `--by` like other invalid flags today.
- Name: **`view`** reads naturally ("vocab view --layout treemap"). `map` is the alternative if
  you prefer it; avoid `chart`/`graph` (overloaded in this project).
- **Corpus scope only in v1**, matching `check` and `table`: the view answers what the guard
  governs. `vocab spread` remains the whole-tree measure and the method docs should repeat the
  distinction. A `--scope tree` can come later if asked.
- **Optional feature:** `vocab view` is additive and never required by `check`, `table`, CI or a
  guard. Docs present it as a read-only view with its own opt-in skill (below), not a new step in
  the method's mandatory loop.
- Output must be deterministic: no clock, no randomness, no network, no locale sorting, fixed
  colour per config term, code-unit tie-breaks. Same inputs → byte-identical HTML/SVG.
- Errors follow the CLI: missing config/corpus/unknown flags exit 1 with the existing style;
  a valid config whose corpus has zero mentions still renders a page saying so (with the
  zero-count term list) and exits 0 — it is not a gate.

### Code shape

- `src/view/model.ts` — `analyzeVocabulary(config, files): VocabularyAnalysis`; split from
  rendering so `--json` and tests use it directly. Reuse `readCorpus`.
- `src/patterns.ts` — export/factor the range matcher so `check` and `view` share boundary,
  plural, retired-longest-match and allow-containment logic (no second regex engine).
- `src/view/layout.ts` — builds `d3-hierarchy` trees (`hierarchy(...).sum(...).sort(...)`) and
  calls `treemap().tile(treemapSquarify)` / `pack()`; bars and heatmap are simple own layout
  helpers. No DOM, no filesystem; coordinates rounded deterministically.
- `src/view/render.ts` — SVG string builders and the HTML page (inline CSS, system font stack,
  no external assets/JS; `<title>` per node; `role="img"` + `<desc>`; a visible data table with
  term counts, kept/drift and groups; notes for zero-mention terms and unlinked allow entries;
  legend explaining canonical / kept by allow / drift). Run bars and the table under every
  hierarchical page so the picture is self-verifying.
- `src/cli.ts` — register `view`, flag validation and help; keep existing commands untouched.
- Docs/record: a new OpenSpec capability `vocabulary-view` (spec: offline deterministic output,
  corpus scope aligned with the gate, no new config, flags and errors, zero-mention/unlinked
  handling, accessible table); README command row + short section; `docs/method.md` a short
  "Show the map" note (when to use, read-only, kept ≠ drift, scope difference from spread);
  CHANGELOG `[Unreleased]` Added.

### Rendering and accessibility specifics

- Palette: Okabe-Ito-like categorical colours assigned by config term order (stable across runs
  and screenshots); text contrast chosen by luminance; never encode status by colour alone —
  labels/legend + the table carry it. 16 terms is the prototype limit; more than 16 colours
  should cycle with labels still identifying cells (or fold small terms).
- Viewport: 1100-wide SVG with `viewBox`, `max-width: 100%`; heights grow with rows for bars/
  heatmap; hierarchy layouts use a fixed ~16:9 canvas.
- Labels: truncate by a simple width estimate and always include `<title>` with full path/counts;
  small cells show only counts. This is a known approximation; don't ship a font-measuring
  dependency.
- Fold threshold: top 16 groups per parent plus `other (k groups)`; rows/cells sorted by mentions
  desc then code unit. Zero-mention terms listed in a note, never given fake area.
- Interaction: none needed in v1. Native SVG `<title>` tooltips work in browsers without JS.

### Tests and verification

- Model tests: fixture counts equal `check`'s drift hits and allow coverage; derived plurals;
  zero-count terms; unlinked allow; before/after Twenty-style drift counting; counts for
  `examples/servers` (5 terms).
- Layout invariants: no overlapping rectangles/circles, containment within parent/viewport, area
  conservation, deterministic output, single-leaf and zero cases (d3 supplies the math; tests
  still guard our padding/rounding and data sums). Snapshot a couple of SVGs.
- CLI tests: flag validation matrix (including `--by` rejected for bars/heatmap), stdout vs
  `--out`, atomic replace, `--json` shape, errors; package test asserts the single pinned
  `d3-hierarchy` dependency; `release.ts` tests cover the new `dist/src/view/*.js` files.
- Verification commands: `bun test`, `bun run typecheck`, `bun run changelog --check`,
  `bun run status --check`, and after doc/CLI edits `bun run build` (published dist must match).
  Local visual check: open the HTML in Chrome or convert SVG with the already-installed
  `rsvg-convert`; do not add a browser test dependency to CI.
- Demo regression evidence to record in the change: run `vocab view` on the nine `vocab-demo`
  repos and both `servers`/`siterr` configs and paste the summary rows (not screenshots) in the
  research record.

### Tools and skills

- **Tooling:** plain Bun/TS tests and `tsc` build; `rsvg-convert` (already installed) or the local
  Chrome for visual checks; no Playwright/CI browser needed. `@designer` / the optional
  `frontend-design` skill (available under `~/.agents/skills-available/`) is useful if the page
  needs real visual polish; the prototype's screenshot is intentionally plain. No OpenPencil
  wireframe is needed — this is a static generated page, not `.tsx` UI — unless you want to design
  the page first.
- **Optional skill — `skills/vocab-view/SKILL.md`** (the review asked for the feature to be
  optional and surfaced through its own skill, not folded into maintenance):
  - **Name / description:** `vocab-view` — "Show a project's vocabulary as a picture: run
    `vocab view`, choose a layout, and read the map without treating it as a gate." Optional,
    copy-only like `vocab-maintenance`; lives under `skills/` in this repo, is not shipped in the
    npm package and is not wired into guards or CI.
  - **When to use:** someone asks what a vocabulary looks like, where a term spreads across the
    corpus, whether retired senses are kept or drifting, or wants a review artifact after a
    sweep. Never use it to decide a gate result; `vocab check` and `vocab table --check` remain
    the enforcement.
  - **Contents (thin, ~40 lines):**
    - Run `vocab view [--config ...] [--layout treemap|pack|bars|heatmap] [--by term|group|retired]
      [--out view.html]`; if `vocab` is not on PATH, ask for `npm install -g agents-vocabulary`
      (Node ≥ 20.18) rather than placing a checkout on PATH.
    - Read the scope: corpus only (not whole-tree `spread`); kept-by-allow is not drift; zero
      mentions and unlinked allow entries are listed below the chart; the bars/table are the
      source of truth for numbers; groups strip the common directory prefix and fold after 16;
      colours follow config order.
    - Guide for picking a layout: treemap default (proportions + groups), circle packing for a
      quick cluster impression, bars for exact comparison and drift, heatmap for multi-term ×
      capability matrices.
    - Boundaries: offline, deterministic, read-only (only writes `--out`); never edit the
      generated picture or treat it as evidence for the gate; never hand-edit `vocabulary.json`
      from the map — that stays with `vocab-maintenance`.
  - `skills/vocab-maintenance/SKILL.md` stays maintenance-only; add at most one pointer line to
    the optional `vocab-view` skill.
  - `docs/agents.md` § "Optional skill" update to list both optional skills; README mentions them.
  - Global `~/.config/opencode/skills/vocab/SKILL.md` (in the opencode config repo, not here):
    mention `vocab view` alongside check/table/spread once shipped.
  - No copy of this recipe belongs in `mermaid-diagrams` or other skills.

## Decisions from the 2026-12-20 review

1. **Dependency:** Option B — **`d3-hierarchy@3.1.3`** as the single runtime dependency (exact
   pin, zero transitive deps). Update the zero-dependency wording and the release file list as
   listed above.
2. **v1 layouts:** **treemap (default), circle packing (secondary), stacked bars, heatmap** —
   checked against your notes: treemap, circle packing and bars agreed; heatmap kept and tuned
   after more examples. **Sunburst and icicle rejected** (not suited visually / hierarchy not
   evident); radial tree rejected; no other layout requested. A data table sits under every page.
3. **CLI:** `vocab view [--config] [--layout treemap|pack|bars|heatmap]
   [--by term|group|retired] [--out] [--json]`, HTML to stdout, corpus scope only; `--by` applies
   to treemap/pack only. As stated.
4. **Data:** no new config fields; grouping is the common-prefix + first-segment rule with
   top-16 folding; no cross-term hierarchy inference.
5. **Optional skill:** add `skills/vocab-view/SKILL.md` as an opt-in companion (not in the npm
   package, not in any guard); keep `vocab-maintenance` unchanged apart from a pointer.

## Limitations and open points

- The prototype's hierarchical layouts used `d3-hierarchy` from a scratch install (never added to
  this repo); Option B takes it into the package as the single runtime dependency.
- Prototype screenshots are rough; test values come from a character-width estimate, not real
  font metrics. The production label fit will differ with system fonts; keep tooltips and the
  table as the source of truth.
- The pre-sweep Twenty case is a reconstruction (`d602f55` corpus files + final config), not a
  demo branch; it proves the drift path, not a shipped before/after view.
- `siterr`'s `brand kit / layer / site / render` term (slashes, zero mentions) looks like a
  config content issue discovered by testing; not this feature's concern.
- Grouping by directory is a useful proxy but not a semantic map: a single capability spec can
  discuss several terms and one term can span many capabilities (visible in the heatmap).
- Co-occurrence, per-term grouping, tree scope, `--diff` before/after and interactive drill-down
  are deliberately out of scope for this suggestion.
- **Packaging note:** the research note is allowlisted in `scripts/release.ts` `EXPECTED_FILES`
  so it ships with the published docs; the prototype screenshots under
  `docs/research/assets/2026-12-20-vocabulary-view/` are excluded from the npm tarball by the
  `!docs/research/assets` entry in `package.json` `files`.

## Implementation check (2026-12-20)

`vocab view` was implemented as change `vocabulary-view` and the compiled `dist/src/cli.js` was run
under Node on the demo repositories. Sizes are HTML bytes per layout (each page also carries the
companion bars and the data table). Every run exited 0, repeated renders were byte-identical, and
the repositories' working trees were unchanged.

| Repo | Files | Mentions | Drift | Treemap | Pack | Bars | Heatmap | Deterministic | Read-only |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| vocab-demo/twenty | 19 | 111 | 0 | 6,851 | 6,556 | 4,131 | 6,414 | yes | yes |
| vocab-demo/yazi | 1,495 | 247 | 0 | 10,406 | 9,476 | 3,874 | 11,757 | yes | yes |
| vocab-demo/ripgrep | 18 | 3 | 0 | 5,892 | 5,772 | 3,974 | 5,482 | yes | yes |
| vocab-demo/fastapi | 157 | 394 | 0 | 6,840 | 6,451 | 3,737 | 7,347 | yes | yes |
| vocab-demo/excalidraw | 41 | 225 | 0 | 5,645 | 5,433 | 3,661 | 5,775 | yes | yes |
| vocab-demo/traefik | 175 | 408 | 0 | 12,471 | 11,014 | 4,481 | 13,370 | yes | yes |
| vocab-demo/servers-fleet | 36 | 1,089 | 0 | 8,754 | 8,226 | 4,401 | 9,294 | yes | yes |
| vocab-demo/grimoire | 456 | 37 | 0 | 6,346 | 5,975 | 3,661 | 6,682 | yes | yes |
| vocab-demo/remindit-app-pwa | 30 | 24 | 0 | 8,184 | 7,611 | 4,103 | 8,891 | yes | yes |
| work/servers | 22 | 847 | 0 | 23,884 | 21,029 | 6,253 | 27,641 | yes | yes |
| work/siterr | 12 | 349 | 0 | 33,637 | 28,710 | 10,492 | 46,869 | yes | yes |

## Sources

- d3-hierarchy docs (treemap, pack): <https://d3js.org/d3-hierarchy/treemap>, <https://d3js.org/d3-hierarchy/pack>;
  npm 3.1.3 metadata and ISC license checked 2026-12-20.
- Mermaid treemap syntax: <https://mermaid.js.org/syntax/treemap.html>; npm `mermaid@13.0.0`,
  `@mermaid-js/diagram-treemap@13.0.0`.
- npm registry / jsDelivr metadata for `echarts@6.1.0`, `plotly.js@4.3.1`,
  `highcharts@13.1.1`, `chart.js@4.6.3`, `chartjs-chart-treemap@5.0.2`,
  `chartjs-chart-circlepack@1.0.1`, `@nivo/circle-packing@0.99.0`, `@observablehq/plot@0.6.19`,
  `squarify@1.1.0`, `treemap-heatmap@1.1.0`, `@mtillmann/circlepacker@0.3.0`,
  `circlepack-chart@1.10.4`, `circlepacker@2.1.0`, `@visa/circle-packing@8.1.0`,
  `@echarts-extension/circle-packing@0.1.0`.
- Measurements: scratch prototype `/private/var/folders/g1/pktp2chd6y18ychrwd2h44lc0000gn/T/opencode/viz-probe/`
  (not committed); assets under `assets/2026-12-20-vocabulary-view/`.
