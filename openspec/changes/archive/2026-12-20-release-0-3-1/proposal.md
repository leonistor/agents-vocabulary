# Proposal

## Why

Both skills now ship in the npm package and the repo carries the view examples; those changes are
implemented, archived as `2026-12-20-ship-skills-in-npm` and `2026-12-20-view-readme-example`, and
the release gate passes on the implementation tree. `0.3.0` is already published and immutable, and
the changes are packaging plus docs with no CLI, config or dependency change, so the next release is
the `0.3.1` patch.

## What Changes

- Set `package.json` to `0.3.1`, rebuild committed `dist/` so its copied manifest matches, and
  promote `CHANGELOG.md` `[Unreleased]` (the skills now ship in the npm package) to
  `## [0.3.1] - 2026-12-20` with a fresh empty `[Unreleased]`.
- Move the CI example pin in `docs/agents.md` to `agents-vocabulary@0.3.1`; historical 0.1.x,
  0.2.0 and 0.3.0 references stay as records.
- Verify, commit on `main`, archive this release change, regenerate `STATUS.md`, create an
  annotated local `v0.3.1` tag, and run `bun run release:check` on the clean tree.
- Hand `npm login`, `npm publish`, the tag push and post-publish verification to Leo; the release
  log entry with the integrity hash is recorded after the publish.

## Capabilities

No spec delta. The behaviour shipped under `vocabulary-view`, `runtime-portability` and
`release-guard` in earlier changes; a release changes no requirement, so this change sets
`skip_specs: true`.

## Impact

`package.json`, `dist/package.json`, `CHANGELOG.md`, `docs/agents.md`, this change, archived change
folder and regenerated `STATUS.md`. Publishing, login, OTP and git push stay with Leo; a published
version is permanent. No code, dependency or spec change.
