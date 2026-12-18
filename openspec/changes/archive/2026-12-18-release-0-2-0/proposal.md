# Proposal

## Why

The portability implementation is committed: the published CLI runs on Node ≥ 20.18 without Bun,
with a committed JS build and a release gate that proves it. That is a real feature, so this is a
minor version. 0.1.x is published and immutable.

## What Changes

- Set `package.json` to `0.2.0`, rebuild committed `dist/` so its copied manifest matches, and promote
  `[Unreleased]` to `[0.2.0] - 2026-12-18` with a fresh empty `[Unreleased]`.
- Move the CI example pin in `docs/agents.md` to `@0.2.0`; historical 0.1.x references stay.
- Verify with the full gate, commit on `main`, create a local annotated `v0.2.0` tag, and hand
  `npm publish` and the push to Leo. Fill the release log with the integrity after publishing.

## Capabilities

No spec delta. The capability changes shipped in `2026-12-18-runtime-portability`; this change is a
release only (`skip_specs: true`).

## Impact

`package.json`, `dist/package.json`, `CHANGELOG.md`, `docs/agents.md`, this change and regenerated
`STATUS.md`. Publishing, login, OTP and git push remain with Leo; a published version is permanent.
