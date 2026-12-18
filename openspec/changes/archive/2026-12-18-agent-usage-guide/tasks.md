# Tasks

- [x] 1.1 Guide — layer: docs. Add `docs/agents.md` with setup, snippet, CI guard, per-agent notes, skill boundary, no-MCP note and troubleshooting; verify: links resolve and README/method content is not duplicated.
- [x] 1.2 Pointer — layer: docs. Link the guide from README § "Keeping the table honest"; verify: the link resolves.
- [x] 1.3 Package shape — layer: cli. Add `docs/agents.md` to `EXPECTED_FILES` in `scripts/release.ts`; verify: `bun run release:check` still passes with the new shipped file.
- [x] 1.4 Changelog — layer: docs. Add the guide under `## [Unreleased]`; verify: `bun run changelog --check` passes.
- [x] 2.1 Verification — layer: repo. Run tests, typecheck, guards, OpenSpec validation and the release gate; verify: all exit 0.
- [x] 2.2 Archive — layer: openspec. Archive the change the same day, regenerate `STATUS.md` and commit; verify: `bun run status --check` passes.
