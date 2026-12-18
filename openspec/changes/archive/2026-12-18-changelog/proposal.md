# Proposal

## Why

`vocab` is at its first public version (`0.1.0`, unreleased) and changes quickly, but nothing tells
a user what changed between versions: `STATUS.md` reports OpenSpec archives for maintainers, and the
commit log speaks in implementation terms. The project already ships the `changelog-generator`
skill to turn commit history into user-facing notes; it needs a changelog to keep them in and a
rule that keeps it current now and after the first version is tagged.

## What Changes

- Add `CHANGELOG.md` in [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) form with
  Semantic Versioning headings and the six categories (`Added`, `Changed`, `Deprecated`, `Removed`,
  `Fixed`, `Security`), opening with `## [Unreleased]` seeded from the history so far. Nothing has
  been released yet, so `0.1.0` is not cut until it is tagged.
- Record the keeping rule in `AGENTS.md` (and in `openspec/config.yaml` archive guidance): a change
  with a user-facing effect updates `[Unreleased]` in the same change and commit; internal work
  (refactors, tests, chores, docs-only edits) stays out; entries are drafted from Conventional
  Commit history with the project `changelog-generator` skill, then edited into user-facing
  wording; at release, `[Unreleased]` becomes `## [x.y.z] - YYYY-MM-DD`, a fresh `[Unreleased]`
  replaces it, and the version matches `package.json`.
- Add `scripts/changelog.ts` and `bun run changelog --check`: a deterministic, offline validator for
  `CHANGELOG.md` (title, one top `[Unreleased]` section, valid descending SemVer headings with ISO
  dates, only the six category headings, no empty section and no entry without a bullet), exiting
  0/1/2 in the shape of `bun run status`; wire it into `.githooks/pre-commit` and CI.
- Point `README.md` at the changelog and the release step.

Out of scope: generating entries automatically from commits (the skill drafts, the author writes),
tag or publish automation, GitHub Releases, compare-link footnotes until tags exist, and inventing
released version headings before a release is tagged.

## Capabilities

### New Capabilities

- `changelog-guard`: keeps `CHANGELOG.md` in Keep a Changelog shape and its release headings in
  SemVer order through a deterministic `bun run changelog --check` validator wired into the
  pre-commit and CI guards.

### Modified Capabilities

None.

## Impact

New `CHANGELOG.md`, `scripts/changelog.ts` and `test/changelog.test.ts`; `package.json` (`changelog`
script), `.githooks/pre-commit`, `.github/workflows/ci.yml`, `AGENTS.md`, `README.md`,
`openspec/config.yaml`; the staged `.opencode/skills/changelog-generator/` project skill lands with
it. No runtime dependencies; the check is deterministic and offline.
