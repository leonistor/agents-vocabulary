# Tasks

- [x] 1.1 Current skill — layer: research. Read the global `vocab` skill and repo skill inventory and map which of the four jobs it covers; verify: note cites exact paths and missing rules.
- [x] 1.2 Agent conventions — layer: research. Read the Agent Skills spec and official Claude Code, Codex and OpenCode docs; verify: install roots and invocation are cited with URLs.
- [x] 1.3 Boundaries — layer: research. Define trigger, allowed edits, never-do rules and commands for each skill, using method docs, specs and the eval findings; verify: each row has evidence.
- [x] 1.4 Findings note — layer: docs. Write `docs/research/2026-12-18-separate-skills.md` with distribution advice and an ordered build proposal; verify: no skill files were created. `bun run release:check` flagged the new shipped doc as unexpected, so both 2026-12-18 research notes were added to the tarball allowlist in a follow-up commit.
- [x] 2.1 Verification — layer: repo. Run `bun run status --check`, `openspec validate --all --strict` and `bun run changelog --check`; verify: all exit 0.
- [x] 2.2 Archive — layer: openspec. Archive this same-day research change and regenerate `STATUS.md`; verify: status is ready-to-open.
