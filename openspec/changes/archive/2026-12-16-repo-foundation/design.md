# Design

## Context

See `proposal.md` — Why. The vocabulary specs were archived as `2026-12-16-vocab-cli` and
the repo now has a baseline commit. siterr already runs the same two-file pattern with a
Bun generator (`scripts/status.ts`) and a date-prefix seal.

## Goals / Non-Goals

**Goals:**

- A generated `STATUS.md` that cannot drift from OpenSpec facts, and a hand-written
  `ROADMAP.md` whose seal is enforced by exit code.
- A real clone-and-check repository: CI, packaging metadata, single-sourced version.

**Non-Goals:**

- No new CLI behaviour and no runtime dependency.
- No publish or tag; Leo creates the GitHub remote and release manually.
- No scheduled STATUS regeneration; the pre-commit guard is the only enforcement.

## Decisions

**D1 — Port the siterr Bun status generator shape instead of a Python script.**
`scripts/status.ts` uses `spawnSync("openspec", ...)` against the documented JSON
commands, reads spec purposes and change `## Why` prose directly from disk, and exposes
`gather`/`derive`/`render`/`main` for tests. Reusing the established shape keeps one
mental model across repos and needs no dependencies.

**D2 — Date-prefix seal, not name equality.** Archive folders are date-prefixed
(`2026-12-16-vocab-cli`). Comparing the `YYYY-MM-DD` prefix needs no mtime `touch` step and
lets several same-day archives land without a roadmap edit. Name equality would require
stamping archive mtimes.

**D3 — Release shape A: a Bun package.** Remove `private`, add a restrictive `files`
allow-list (`src`, `docs`, `README.md`, `LICENSE`), expose `status` and keep the shebanged
`src/cli.ts` bin. Single-source the version through `package.json` (JSON import). Smoke
test with `bun pm pack` installed into a temporary project. "Released" means a tagged
version published to the registry; until then the siterr/servers migration notes remain
pointers, not obligations.

**D4 — Enforcement via pre-commit guard plus advisory guidance.** The guard runs
`bun run status --check` (fail closed). `AGENTS.md` and `openspec/config.yaml`
`operations.archive.guidance` tell an agent the same command and seal; a hook still
requires a fresh clone to run `git config core.hooksPath .githooks` once.

## Risks / Trade-offs

- [CI needs the OpenSpec CLI] → install the pinned `@fission-ai/openspec` version (2.4.1)
  in the workflow and run `openspec validate --all --strict`.
- [STATUS timestamp churn] → exclude the `Generated` line from the idempotence comparison.
- [Packaging a `.ts` bin only works on Bun] → `engines.bun >= 1.2.0` and README requirements
  already state Bun; compiled binaries stay a later option (roadmap refused/deferred).

## Migration Plan

Generate `STATUS.md` for the current archive, then commit the archive, `ROADMAP.md`,
`STATUS.md` and the foundation files together. Rollback is deleting the new files; the
archived specs remain valid on their own.
