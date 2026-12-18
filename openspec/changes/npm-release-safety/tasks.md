# Tasks

- [x] 1.1 Developer guide — layer: docs. Add `docs/release.md` with permanent-publish facts, the recovery ladder, the Bun-only caveat, the pre-publish checklist and primary-source URLs; verify: links resolve and `AGENTS.md`/`README.md` point to it.
- [x] 1.2 Pointers — layer: docs. Link the guide from `README.md` § Changelog and Install, and add a publishing bullet to `AGENTS.md`; verify: both sections read correctly.
- [x] 2.1 Release gate — layer: src/test. Add `scripts/release.ts`, the `release:check` script in `package.json` and `test/release.test.ts`; verify: scenario tests cover manifest, tarball allowlist and changelog version.
- [x] 2.2 Spec delta — layer: openspec. Add one `release-guard` capability with three behaviour-level requirements; verify: `openspec validate npm-release-safety --strict` passes.
- [x] 3.1 Changelog — layer: docs. Record the guide and gate under `## [Unreleased]`; verify: `bun run changelog --check` passes.
- [x] 3.2 Verification — layer: repo. Run tests, typecheck, both guards, OpenSpec validation and an end-to-end `bun run release:check` on a clean tree; verify: all exit 0 and `npm publish --dry-run` still has no warnings.
- [x] 3.3 Record and commit — layer: openspec. Archive the same-day change, regenerate `STATUS.md` and commit on `main`; verify: `bun run status --check` passes and nothing was pushed or published.
