---
title: Viewing the vocabulary
description: Four layouts, kept versus drift, corpus scope, and how to read vocab view.
---

`vocab view` derives a read-only model from the same corpus and matching rules as `vocab check`
and prints one self-contained, offline HTML page — inline CSS and SVG, no scripts, no network.

```sh
vocab view --out vocab-view.html
vocab view --layout pack --out pack.html
vocab view --layout heatmap --out map.html
vocab view --layout bars
```

## Four layouts

![Four vocab view layouts for the servers vocabulary: treemap, circle packing, stacked bars and heatmap](/agents-vocabulary/images/vocab-view-layouts.png)

- **`treemap`** (default) splits term blocks into directory groups; `--by term|group|retired`
  chooses the nesting.
- **`pack`** is nested circle packing; `--by` applies here too.
- **`bars`** ranks terms with canonical, kept-by-allow and drift segments.
- **`heatmap`** shows terms × directory groups.

## Reading the counts

- **Kept, not retired.** A retired occurrence inside an allow match is **kept**; anything
  uncovered is **drift**. Zero-drift vocabularies still show kept senses: `target` in
  `examples/servers` has 13 of its 17 mentions kept by reasoned allow entries.
- **Corpus scope.** `view` counts the gate's corpus: config `corpus` minus `exclude`, allow
  coverage applied. `spread` stays whole-tree and ignores allow entries; the numbers legitimately
  differ (Yazi *directory*: 30 here, 55 whole-tree).
- **Honest edges.** Zero-mention terms and unlinked allow entries are listed in notes rather than
  drawn; a visible data table carries the numbers, and the legend repeats the colours.

## Example — `examples/servers` in the bars layout

```sh
bun run src/cli.ts view --layout bars --config examples/servers/vocabulary.json --out servers-view.html
```

![Vocabulary view page for examples/servers in the bars layout](/agents-vocabulary/images/vocab-view-servers-bars.png)

The page has 5 terms and 24 mentions: 9 canonical, 15 kept retired, 0 drift. Look at `target`:
13 of its 17 mentions are retired senses kept by reasoned allow entries, not drift; `app`,
`instrument` and `subject` carry canonical mentions only. The legend and data table under the
chart repeat the counts, and the footer notes the page is read-only.

Open the generated pages for the same vocabulary in each layout:
[treemap](../../demo/servers-treemap.html), [circle packing](../../demo/servers-pack.html),
[stacked bars](../../demo/servers-bars.html), [heatmap](../../demo/servers-heatmap.html).

## More detail

- **Directory groups** strip the prefix shared by the corpus files and use the next segment
  (`(root)` for files without one), keeping the 16 largest groups per term and folding the rest
  into `other`.
- **`--json`** prints the derived model (`scope`, `grouping`, `terms`, `allow`) instead of HTML.
- **`--out file`** writes the page atomically.
- The optional
  [`vocab-view` skill](https://github.com/leonistor/agents-vocabulary/blob/main/skills/vocab-view/SKILL.md)
  explains how to run and read the view; it is not a gate input.
