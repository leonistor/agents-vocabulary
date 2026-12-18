# Proposal

## Why

Publishing is one-way: a published `name@version` can never be reused, even after unpublishing, and
the tarball bytes are pinned by integrity hashes (<https://docs.npmjs.com/policies/unpublish>,
<https://docs.npmjs.com/cli/v11/commands/npm-publish>). The first publish had a bin manifest warning
only because a local dry run caught it. Leo asked to research the official docs, check for a suitable
installable skill, review the plan with Oracle, update the developer docs and add a `package.json`
script that makes the check repeatable.

## What Changes

- Add `docs/release.md`: what is permanent, the recovery ladder (new patch → deprecate → dist-tag →
  unpublish with its conditions), this package's Bun-only risk, the pre-publish checklist and the
  exact human commands, with primary-source URLs.
- Add `bun run release:check` (`scripts/release.ts`): a fail-closed local gate that checks a clean
  tree, a matching version tag and released changelog section, the exact npm tarball file list, and
  that a packed tarball installs into a clean prefix and runs `vocab help`. It never publishes,
  never edits `package.json`, and never runs network checks — those are printed as human steps.
- Link the guide from `README.md` and `AGENTS.md`, including that npm does not warn about
  `engines.bun`.
- Add a narrow `release-guard` capability with three behaviour-level requirements; no CLI behaviour
  changes and no runtime dependencies.
- No skill is installed: the catalogue has no release-safety skill, `changelog-generator` is already
  installed for release notes and `bun-development` is already global.

## Capabilities

### New Capabilities

- `release-guard` — a local, offline pre-publish gate over repository state, tarball contents and an
  installed smoke test.

### Modified Capabilities

None. The deterministic CLI commands stay offline; the gate is a maintainer script.

## Impact

`docs/release.md`, `README.md`, `AGENTS.md`, `scripts/release.ts`, `test/release.test.ts`,
`package.json` (script), `CHANGELOG.md`, `openspec/` (this change and the `release-guard` delta),
`STATUS.md` (generated). Publishing itself, login, OTP, tag choice and pushing stay with Leo. The
Bun-only-vs-build-to-JavaScript decision is explicitly out of scope and must be settled before the
first publish.
