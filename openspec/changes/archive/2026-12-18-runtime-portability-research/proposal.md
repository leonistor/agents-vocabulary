# Proposal

## Why

Leo decided that forcing Bun on users would be a mistake. 0.1.1 is published and immutable, so the
next release must work for users who have Node but not Bun. Before implementing, the smallest change
and its trade-offs must be established with evidence.

## What Changes

- Add `docs/research/2026-12-18-runtime-portability.md`: observed Bun dependencies in shipped code,
  why native TS fails once installed under `node_modules`, the options compared (native TS, tsc emit,
  Bun bundle, dual entries, Bun-only), and a recommendation.
- Record the reversal in `docs/release.md` and put runtime portability first in `ROADMAP.md`, ahead of
  separate agent skills.
- No CLI change and no spec delta: this change produces findings; implementation waits for Leo's pick
  (`skip_specs: true`).

## Capabilities

No capability gets a delta. Layers touched: docs (the findings note, roadmap, release guide),
research only. Out of scope: changing the published 0.1.1, adding runtime dependencies, and building
the `dist/` artifact.

## Impact

`docs/research/2026-12-18-runtime-portability.md` (new), `docs/release.md`, `ROADMAP.md`, this change
and regenerated `STATUS.md`. The recommended build direction is a decision for Leo, not an action
taken here.
