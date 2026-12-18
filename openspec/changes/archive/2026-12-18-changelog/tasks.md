# Tasks

## 1. Changelog foundation

- [x] 1.1 Land the project `changelog-generator` skill — layer: docs. Commit the staged `.opencode/skills/changelog-generator/SKILL.md` as `chore: add changelog-generator skill` per the project-skills recipe. Verify: it matches `~/.agents/skills-available/changelog-generator` byte-for-byte, appears in `git ls-files .opencode/skills`, and `~/.agents/skills` is unchanged.
- [x] 1.2 Seed `CHANGELOG.md` — layer: docs. Create the root changelog in Keep a Changelog 1.1.0 form with one `[Unreleased]` section, drafted from current commit history with the `changelog-generator` skill: user-facing `Added`, `Changed` and `Fixed` entries, internal work omitted, no version heading and no compare links. Verify: every heading is an allowed category, and a read against README and history finds no invented behaviour.
- [x] 1.3 Keeping rule in docs — layer: docs. Add the changelog convention to `AGENTS.md`, the archive update rule and command to `openspec/config.yaml`, and a README pointer plus release step (`[Unreleased]` to `## [x.y.z] - YYYY-MM-DD`, fresh `[Unreleased]`, `package.json` match, draft with the skill). Verify: all three name `bun run changelog --check`, the same `[Unreleased]` rule and release step.

## 2. Validator

- [x] 2.1 Implement `scripts/changelog.ts` — layer: src. Add the pure fence-aware validator and `main(options)` CLI: title, single first `[Unreleased]`, release heading format/date/descending order/duplicates, allowed once-per-section categories with bullets, empty released version; findings as `CHANGELOG.md:<line>: <message>`; exit codes 0 valid, 1 findings, 2 unreadable input; read-only. Verify: `bun run src/changelog.ts --help`-free direct run against the seeded changelog exits 0 and writes nothing.
- [x] 2.2 Validator tests — layer: test. Add `test/changelog.test.ts` covering valid pass (including empty `[Unreleased]` and fenced `#` lines), missing/duplicate title or `[Unreleased]`, malformed/out-of-order/duplicate version headings and invalid dates, unknown/duplicate/empty categories, empty released version, exit 1 findings, exit 2 unreadable input, and read-only behaviour. Verify: `bun test` passes.
- [x] 2.3 CLI script entry — layer: cli. Add `"changelog": "bun scripts/changelog.ts"` to `package.json`. Verify: `bun run changelog --check` exits 0 on the seeded changelog and 1 on a malformed fixture.

## 3. Guards

- [x] 3.1 Wire pre-commit and CI — layer: cli. Add `bun run changelog --check` to `.githooks/pre-commit` after the status guard and as a step in `.github/workflows/ci.yml`. Verify: with a malformed `CHANGELOG.md` the hook refuses a commit and both commands exit non-zero; restore the valid file before continuing.

## 4. Verification

- [x] 4.1 Full verification — layer: test. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run status --check`, `bun run changelog --check`. Verify: all exit 0.

## Workflow follow-up

- Archive after checks; update the `ROADMAP.md` seal if the archive date is newer and regenerate `STATUS.md`; commit archive + roadmap + status together.
