# Proposal

## Why

`vocab view` and its optional `vocab-view` skill are implemented, reviewed and archived as
`2026-12-20-vocabulary-view`; the release gate passes on the implementation commit. `0.2.0` is
already published and immutable, and the new command plus `d3-hierarchy` runtime dependency are a
minor change for this pre-1.0 package, so the next release is `0.3.0`.

## What Changes

- Set `package.json` to `0.3.0`, rebuild committed `dist/` so its copied manifest matches, and
  promote `CHANGELOG.md` `[Unreleased]` (vocab view, optional `vocab-view` skill, optional
  `vocab-maintenance` skill) to `## [0.3.0] - 2026-12-20` with a fresh empty `[Unreleased]`.
- Move the CI example pin in `docs/agents.md` to `agents-vocabulary@0.3.0`; historical 0.1.x and
  0.2.0 references stay as records.
- Verify, commit on `main`, archive this release change, regenerate `STATUS.md`, create an
  annotated local `v0.3.0` tag, and run `bun run release:check` on the clean tree.
- Hand `npm login`, `npm publish`, the tag push and post-publish verification to Leo; the release
  log entry with the integrity hash is recorded after the publish.

## Capabilities

No spec delta. The behaviour shipped under `vocabulary-view` and the `runtime-portability` update
in `2026-12-20-vocabulary-view`; a release changes no requirement, so this change sets
`skip_specs: true`.

## Impact

`package.json`, `dist/package.json`, `CHANGELOG.md`, `docs/agents.md`, this change, archived change
folder and regenerated `STATUS.md`. Publishing, login, OTP and git push stay with Leo; a published
version is permanent. No code, dependency or spec change.
