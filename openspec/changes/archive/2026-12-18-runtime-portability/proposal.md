# Proposal

## Why

Leo decided that forcing Bun on users would be a mistake. 0.1.x is published and immutable, so the
next version must work for users with Node but no Bun. Native TypeScript fails once npm installs it
under `node_modules`; a compiled JS build is the smallest dependable route (findings:
`docs/research/2026-12-18-runtime-portability.md`).

## What Changes

- Replace the three shipped Bun call sites (`Bun.Glob` in `corpus.ts`/`spread.ts`, `Bun.file` in
  `cli.ts`) with a small `node:`-only glob helper and `access`.
- Add `tsconfig.build.json` and a committed `dist/` compiled with `rewriteRelativeImportExtensions`;
  point the `node`-shebang bin at `dist/src/cli.js`, ship `dist` instead of `src`, set
  `engines.node >=20.18.0` and drop `engines.bun`.
- Extend `release:check`: verify the committed build matches a fresh one, allowlist the compiled
  files, assert the node shebang and run the installed bin under `node`.
- Add a `runtime-portability` capability and update the `release-guard` tarball scenario for the
  compiled layout. Update README, agent guide, release guide and changelog.
- No runtime dependencies; `check`, `table` and `spread` stay offline and deterministic.

## Capabilities

### New Capabilities

- `runtime-portability` — the published CLI runs on Node without Bun, with a reproducible build.

### Modified Capabilities

- `release-guard` — its tarball and installed-smoke scenarios now describe compiled JS under `dist/`
  and an explicit Node run.

## Impact

`src/`, `bin/vocab.js`, `dist/` (new), `tsconfig.build.json` (new), `package.json`, `scripts/release.ts`,
tests, `README.md`, `docs/agents.md`, `docs/release.md`, `CHANGELOG.md` and the spec deltas. Published
0.1.x versions are untouched.
