# Design

- **Version:** `0.3.0` is a minor release because `vocab view` is a new command, its optional skill
  and a new runtime dependency (`d3-hierarchy@3.1.3`); a patch would misstate the change. The
  package is pre-1.0, so minor carries a feature addition.
- **Build:** `dist/package.json` is copied from the root manifest at build time, so the root bump
  requires `bun run build`; `release:check` compares a fresh build with the committed artifact and
  would fail on a stale manifest. The `dist/src/view/*.js` modules are already committed and
  allowlisted from the implementation change.
- **Changelog:** `[Unreleased]` stays first, `0.3.0` carries `2026-12-20` and all three Unreleased
  `### Added` entries (vocab view, optional `vocab-view` skill, optional `vocab-maintenance`
  skill), and a fresh empty `[Unreleased]` opens the file. `bun run changelog --check` validates
  ordering and headings.
- **Pinned reference:** only the CI example pin in `docs/agents.md` tracks the current version;
  move it to `@0.3.0`. Release notes and historical version statements stay.
- **Order:** verify → commit → tag → archive → gate → human publishes → release log → push. The
  tag is local until push so it can still be corrected; no pushes or publishes in this change.
  Archiving the release change on 2026-12-20 keeps the existing `2026-12-20` seal valid.
