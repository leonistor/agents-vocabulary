# Proposal

## Why

`agents-vocabulary@0.1.0` is published. Since then the repo has added an agent adoption guide, a
pre-publish gate, a release guide and a README epigraph — documentation and tooling, not CLI behaviour.
A patch release ships them under strict SemVer.

## What Changes

- Set `package.json` version to `0.1.1` and promote `[Unreleased]` to `[0.1.1] - 2026-12-18`, with a
  fresh empty `[Unreleased]`.
- Add the Wittgenstein epigraph (Tractatus 5.6) directly under the README title, and record it as a
  user-facing change in the changelog.
- Move version-pinned references to `0.1.1`: the CI snippet in `docs/agents.md`, and generalize the
  "first publish" hints in `docs/release.md` and the `release:check` output.
- Verify, commit, create a local annotated `v0.1.1` tag, then hand `npm publish` and the push to Leo.
  Fill the release log with the publish integrity afterwards, before the push.

## Capabilities

No spec delta. No CLI command, flag or config behaviour changes — documentation and release process
only (`skip_specs: true`). The `release-guard` spec already covers the gate's checks.

## Impact

`package.json`, `CHANGELOG.md`, `README.md`, `docs/agents.md`, `docs/release.md`,
`scripts/release.ts`, this change and regenerated `STATUS.md`. Publishing, login, OTP and git push
stay with Leo; the version is permanent once published.
