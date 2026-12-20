# Design

- **Composition:** 2×2 grid of the four chart cards, 16 px padding, 12 px gap, source page
  background `#f1f5f9`, each card the view's own `section.card.chart` markup. Image is
  1200×632; trailing blank page height is cropped with a 1200×632 crop.
- **Source vocabulary:** `/Users/leo/work/servers/vocabulary.json` (22 corpus files, 5 terms,
  847 mentions). No fixture or example vocabulary changes.
- **Generation:** render each layout to a temp HTML with
  `bun run src/cli.ts view --layout <layout> --config /Users/leo/work/servers/vocabulary.json --out <tmp>/servers-real-<layout>.html`,
  assemble the four `<section class="card chart" data-layout="...">` blocks with the view's inline
  style, screenshot with headless Chrome at 1200×820, crop to 1200×632 with ImageMagick.
- **README copy:** image after the intro closing sentence, then one italic line:
  `*vocab view` on the `servers` vocabulary (22 files, 5 terms, 847 mentions): treemap
  (default), circle packing, stacked bars and heatmap — offline, deterministic HTML. [Commands
  and reading guide](#viewing-the-vocabulary).*`
  Keep `## Why it helps` immediately after.
- **Allowlist and test:** add `docs/images/vocab-view-layouts.png` to `EXPECTED_FILES` in sorted
  order and extend the shipped-view-screenshot assertion in `test/release.test.ts`.
- **No changelog:** docs-only edit under the project rule. Next package release (not this
  change) will pick up the new asset; the current 0.3.1 tarball stays immutable.
