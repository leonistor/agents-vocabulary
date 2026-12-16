# Tasks

## 1. Repository and packaging

- [x] 1.1 CI workflow — layer: repo. Add `.github/workflows/ci.yml` running `bun install --frozen-lockfile`, `bun test`, `bun run typecheck` and `openspec validate --all --strict` on push and pull request. Verify: YAML parses and every local command exits 0.
- [x] 1.2 Bun package shape — layer: repo. Remove `private`, add the `files` list, add the `status` script, and derive the Datamuse user-agent version from `package.json` (single source). Verify: `bun pm pack` packed into a temporary directory and its CLI runs `help`; `bun test` and `bun run typecheck` pass.
- [x] 1.3 Release-shape note — layer: docs. Update README status/requirements to name the beta Bun package shape and define "released" (first tagged registry release). Verify: wording matches `package.json`.

## 2. Roadmap and status sync

- [x] 2.1 Status generator — layer: scripts. Add `scripts/status.ts` (gather, derive, render, main, `--check`) and `test/status.test.ts` covering current seal, stale/missing seal, in-flight state, unparseable inputs (exit 2, no write) and idempotent writes. Verify: tests pass.
- [x] 2.2 Roadmap and generated status — layer: docs. Add `ROADMAP.md` with `roadmap_through: 2026-12-16-vocab-cli` and Next/Waiting/Refused sections; run `bun run status` to generate `STATUS.md`. Verify: second run writes nothing; `bun run status --check` exits 0.
- [x] 2.3 Guard and guidance — layer: repo. Add `.githooks/pre-commit` running `bun run status --check`; add the report-and-seal rule to `AGENTS.md` and `operations.archive.guidance` to `openspec/config.yaml`. Verify: hook path executable and `bun run status --check` exit 0.

## 3. Integration and close

- [x] 3.1 Full verification — layer: test. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run status --check`. Verify: all exit 0.

## Workflow follow-up

- Archive this change after checks pass; the date-prefix seal needs no edit for a same-day archive, but regenerate `STATUS.md` and commit archive + status together.
