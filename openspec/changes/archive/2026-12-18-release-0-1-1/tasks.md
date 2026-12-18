# Tasks

- [x] 1.1 Version — layer: repo. Set `package.json` to `0.1.1`; verify: `npm pkg get version` prints it.
- [x] 1.2 Changelog — layer: docs. Promote `[Unreleased]` to `[0.1.1] - 2026-12-18`, add a fresh `[Unreleased]` and a Changed bullet for the epigraph; verify: `bun run changelog --check`.
- [x] 1.3 Epigraph — layer: docs. Add the Tractatus 5.6 quote directly under the README title, verbatim; verify: rendered README opens with title, quote, tagline.
- [x] 1.4 Pinned references — layer: docs/cli. Move `docs/agents.md` CI pin to `@0.1.1` and generalize the first-publish hints in `docs/release.md` and `scripts/release.ts`; verify: grep finds no stale current-version pin.
- [x] 2.1 Verification — layer: repo. Run tests, typecheck, both guards, OpenSpec validation, `npm publish --dry-run` and `bun run release:check` on a clean tree; verify: all exit 0 with no publish warnings.
- [x] 2.2 Commit and tag — layer: repo. Commit release prep on `main`, create annotated local tag `v0.1.1`, archive this change and regenerate `STATUS.md`; verify: `git status --porcelain` is empty and `bun run status --check` passes.
- [x] 2.3 Publish — layer: registry. Leo ran `npm publish`; verified the version endpoint and tarball, installed the published tarball and ran `vocab help`, then filled the release log. `latest` in the packument was still propagating; push remains with Leo.
