# Proposal

## Why

`vocab-maintenance` and `vocab-view` are reviewed repo source under `skills/`, but the npm tarball
excludes them. README's view section and `docs/agents.md` already link to them, and npm is the
CLI's normal install path, so a user who installs `agents-vocabulary` cannot copy either skill
without cloning the repository. Leo picked shipping both in `0.3.1` (Inbox 2026-12-20).

## What Changes

- Add `skills` to `package.json` `files` so the npm package carries
  `skills/vocab-maintenance/SKILL.md`, `skills/vocab-maintenance/references/gate-rules.md` and
  `skills/vocab-view/SKILL.md`.
- Add those three paths to the exact tarball allowlist in `scripts/release.ts` and assert them in
  the release tests; the `!docs/research/assets` exclusion stays.
- Update `docs/agents.md` so both skills can be copied from an installed package
  (`node_modules/agents-vocabulary/skills/` or `$(npm root -g)/agents-vocabulary/skills/`), and
  remove the "not in the npm package" statement.
- Record the packaging change under `## [Unreleased]` in `CHANGELOG.md`.
- The `0.3.1` version bump, release gate, tag and publish are a separate release change.

## Capabilities

No spec delta: skills remain guidance, not CLI behaviour, and the release guard already requires
the tarball to match its allowlist exactly (`skip_specs: true`). Out of scope: automatic
installation into `.claude/skills`, `.agents/skills` or `.opencode/skills` (npm has no hook for
it), skills-directory submissions, edits to the skill guidance and any CLI or config change.

## Impact

`package.json`, `scripts/release.ts`, `test/release.test.ts`, `docs/agents.md`, `CHANGELOG.md`,
this change and regenerated `STATUS.md`. The next npm tarball grows by three skill files; the
package's runtime code and dependencies are unchanged.
