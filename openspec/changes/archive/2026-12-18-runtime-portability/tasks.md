# Tasks

- [x] 1.1 Portable glob — layer: src/test. Replace `Bun.Glob` in corpus/spread and `Bun.file` in cli with a `node:`-only helper and `access`; verify: scenario tests pin root, `**/*.md`, trailing `**`, dot and file-only semantics, and `bun test` passes.
- [x] 1.2 Build — layer: repo. Add `tsconfig.build.json`, commit `dist/` compiled with `rewriteRelativeImportExtensions`, point the node-shebang bin at it, ship `dist` instead of `src`, set `engines.node` and drop `engines.bun`; verify: `node dist/src/cli.js` runs all five commands.
- [x] 1.3 Release gate — layer: cli/test. Check node shebang, engines, compiled allowlist, build freshness and an installed run under `node`; verify: `test/release.test.ts` and `test/package.test.ts` cover the new rules.
- [x] 1.4 Specs — layer: openspec. Add `runtime-portability` and modify the `release-guard` tarball and smoke requirements; verify: `openspec validate runtime-portability --strict` passes.
- [x] 1.5 Docs — layer: docs. Update README, `docs/agents.md`, `docs/release.md` and `CHANGELOG.md`; verify: no user-facing doc still says users need Bun.
- [x] 2.1 Verification — layer: repo. Run tests, typecheck, both guards, OpenSpec validation and `bun run release:check` on a clean tree; verify: all exit 0. `npm publish --dry-run` is not applicable until the version is bumped because 0.1.1 is already published.
- [x] 2.2 Archive — layer: openspec. Archive the change and regenerate `STATUS.md`; verify: status is ready-to-open.
