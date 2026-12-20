# Tasks

- [x] 1.1 Package shape — layer: repo. Add `"skills"` to `package.json` `files`; verify: `npm pack --dry-run --json` lists all three skill files and no research asset.
- [x] 1.2 Release allowlist — layer: repo/test. Add `skills/vocab-maintenance/SKILL.md`, `skills/vocab-maintenance/references/gate-rules.md` and `skills/vocab-view/SKILL.md` to `EXPECTED_FILES` in `scripts/release.ts`; assert them in `test/release.test.ts`; verify: `bun test test/release.test.ts` and the dry-run pack list match the allowlist exactly.
- [x] 1.3 Copy docs — layer: docs. Update `docs/agents.md` to offer copying from `node_modules/agents-vocabulary/skills/` or `$(npm root -g)/agents-vocabulary/skills/` and remove "not in the npm package"; verify: no doc says the skills are absent from npm and links resolve.
- [x] 1.4 Changelog — layer: docs. Add the `[Unreleased]` entry for shipping both skills; verify: `bun run changelog --check`.
- [x] 2.1 Verification — layer: repo. Run `bun test`, `bun run typecheck`, `bun run changelog --check` and `npm pack --dry-run --json`; verify: all exit 0 and the pack list contains the three skills.
