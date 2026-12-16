# Proposal

## Why

The review found a healthy CLI but no committed history, no CI, an unarchived OpenSpec
change, and no roadmap that keeps intent separate from generated facts. The approved
roadmap puts this foundation first, before further code changes.

## What Changes

- Commit the reviewed baseline (already done before this change's implementation).
- Fix the one spec drift (`vocabulary-table` notes cell), archive `vocab-cli`, and sync
  the four main specs.
- Add a minimal CI workflow running tests, typecheck and strict OpenSpec validation.
- Establish the `ROADMAP.md` + generated `STATUS.md` two-file pattern with a date-prefix
  `roadmap_through:` seal, a Bun status generator, tests, pre-commit guard and archive
  guidance.
- Adopt release shape A (Bun package): remove `private`, add a restrictive `files` list,
  single-source the version, and document what "released" means for the siterr/servers
  migration notes.

## Capabilities

### New Capabilities

- `roadmap-status-sync`: generated status derived from OpenSpec, a sealed hand-written
  roadmap, and a guard that fails when the seal falls behind the newest archive.

### Modified Capabilities

None. CI, packaging and README wording are repository concerns, not spec-level behaviour.

## Impact

`scripts/status.ts`, `test/status.test.ts`, `ROADMAP.md`, `STATUS.md`, `.githooks/pre-commit`,
`.github/workflows/ci.yml`, `package.json`, `AGENTS.md`, `openspec/config.yaml`, README.
No runtime dependencies; no CLI command behaviour changes.
