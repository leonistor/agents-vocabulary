# Tasks

- [x] 1.1 Version — layer: repo. Set `package.json` to `0.3.0` and rebuild `dist/`; verify: both `package.json` and `dist/package.json` report `0.3.0`, and `bun run build` leaves no further changes.
- [x] 1.2 Changelog — layer: docs. Promote `CHANGELOG.md` `[Unreleased]` to `## [0.3.0] - 2026-12-20` and add a fresh empty `## [Unreleased]`; verify: `bun run changelog --check` exits 0.
- [x] 1.3 Pinned reference — layer: docs. Move the CI example pin in `docs/agents.md` to `agents-vocabulary@0.3.0`; verify: no current-version pin still reads `0.2.0` (`rg -n 'agents-vocabulary@' docs/agents.md README.md`).
- [x] 2.1 Pre-commit verification — layer: repo. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run changelog --check`, `bun run status --check` and `npm publish --dry-run`; verify: all exit 0 with no publish warnings.
- [x] 2.2 Commit, tag and archive — layer: repo. Commit on `main`, archive this release change, regenerate `STATUS.md` and create an annotated local tag `v0.3.0`; verify: clean tree, `bun run status --check` passes, and `v0.3.0` points at the release commit.
- [x] 2.3 Release gate — layer: repo. On the clean tagged tree run `bun run release:check`; verify: clean tree, manifest, build, changelog, version tag, tests, typecheck, guards, 25-file tarball, tarball install and Node help smoke all pass.
- [ ] 2.4 Publish — layer: registry. Leo runs `npm login`, `npm publish` and `git push origin main --follow-tags`, verifies a scratch install runs `help` and `view --json` under Node, then the release log entry with the integrity hash is added and the change closed; verify: npm reports `0.3.0` as `latest` with `gitHead` at the release commit.
