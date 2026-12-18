# Tasks

- [x] 1.1 Version — layer: repo. Set `package.json` to `0.2.0` and rebuild `dist/`; verify: both manifests report `0.2.0` and `release:check` accepts the build.
- [x] 1.2 Changelog — layer: docs. Promote `[Unreleased]` to `[0.2.0] - 2026-12-18` and add a fresh `[Unreleased]`; verify: `bun run changelog --check` passes.
- [x] 1.3 Pinned reference — layer: docs. Move the CI example in `docs/agents.md` to `@0.2.0`; verify: no current-version pin still reads `0.1.1`.
- [x] 2.1 Verification — layer: repo. Run tests, typecheck, both guards, OpenSpec validation, `npm publish --dry-run` and `bun run release:check`; verify: all exit 0 with no publish warnings.
- [x] 2.2 Commit and tag — layer: repo. Commit on `main`, archive this change, regenerate `STATUS.md` and create annotated local tag `v0.2.0`; verify: clean tree and `bun run status --check` passes.
- [x] 2.3 Publish — layer: registry. Leo ran `npm publish`; registry reports `0.2.0` as `latest` with `gitHead` at `587ac65`, and a scratch install ran `help`, `check` and `table` under `node` without Bun. The release log is filled; push remains with Leo.
