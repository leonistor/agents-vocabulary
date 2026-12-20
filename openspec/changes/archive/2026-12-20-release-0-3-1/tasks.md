# Tasks

- [x] 1.1 Version — layer: repo. Set `package.json` to `0.3.1` and run `bun run build`; verify: both `package.json` and `dist/package.json` report `0.3.1`, and a fresh `bun run build` leaves no further changes.
- [x] 1.2 Changelog — layer: docs. Promote `CHANGELOG.md` `[Unreleased]` to `## [0.3.1] - 2026-12-20` and add a fresh empty `## [Unreleased]`; verify: `bun run changelog --check` exits 0.
- [x] 1.3 Pinned reference — layer: docs. Move the CI example pin in `docs/agents.md` to `agents-vocabulary@0.3.1`; verify: no current-version pin still reads `0.3.0` (`rg -n 'agents-vocabulary@' docs/agents.md README.md`).
- [x] 2.1 Pre-commit verification — layer: repo. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run changelog --check`, `bun run status --check` and `npm publish --dry-run`; verify: all exit 0 with no publish warnings.
- [x] 2.2 Commit, tag and archive — layer: repo. Archive this release change, regenerate `STATUS.md`, commit on `main` and create an annotated local tag `v0.3.1`; verify: clean tree, `bun run status --check` passes, and `v0.3.1` points at the release commit.
- [x] 2.3 Release gate — layer: repo. On the clean tagged tree run `bun run release:check`; verify: clean tree, manifest, build, changelog, version tag, tests, typecheck, guards, 29-file tarball, tarball install and Node help smoke all pass.
- [ ] 2.4 Publish — layer: registry. Leo runs `npm publish` and pushes `main` with `--follow-tags`; verify: registry reports `0.3.1` as `latest` and a scratch install from the registry runs `help`, `view --json` and `view --layout pack` under `node` without Bun. Fill the release log and this task after publication.
