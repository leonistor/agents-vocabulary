# Proposal

## Why

README describes `vocab view`'s four layouts in flags and prose and shows only one bars page
deep in "Viewing the vocabulary"; the four-layout picture is not visible before "Why it helps".
Leo picked a 2×2 contact sheet rendered from the full `servers` vocabulary
(Inbox 2026-12-20): the checked-in one-file `examples/servers` sample collapses the treemap to
one `(root)` group and the heatmap to one column, so it cannot show the layouts doing real work.

## What Changes

- Add `docs/images/vocab-view-layouts.png`: a 1200×632 2×2 contact sheet of the four layouts
  from `vocab view --config ~/work/servers/vocabulary.json` — treemap, circle packing, stacked
  bars and heatmap — cropped to each chart card (title, subtitle and chart; the page header,
  legend and data table stay out).
- Place the image directly after the README intro paragraph and before `## Why it helps`, with a
  short italic caption naming the `servers` source (22 files, 5 terms, 847 mentions), the four
  layouts and a link to "Viewing the vocabulary".
- Add the image path to the exact tarball allowlist in `scripts/release.ts` and assert it in
  `test/release.test.ts`.
- Docs-only: no changelog entry; no version bump (0.3.1 is published; this ships next release).

## Capabilities

No spec delta (`skip_specs: true`): no CLI, flag, config or spec behaviour changes; this adds a
README illustration and an allowlisted asset. Out of scope: enriched `examples/servers` corpus,
per-layout pages, removing the existing bars screenshot, version change and publishing.

## Impact

`docs/images/vocab-view-layouts.png`, `README.md`, `scripts/release.ts`, `test/release.test.ts`,
this change and regenerated `STATUS.md`. The next tarball grows by one 1x PNG; no code or
dependency changes.
