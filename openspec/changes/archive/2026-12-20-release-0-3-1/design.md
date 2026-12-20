# Design

- **Version:** `0.3.1` is a patch release: no CLI command, flag, dependency or config behaviour
  changes; the tarball adds three skill files and one screenshot, and the docs add the view
  examples.
- **Build:** `dist/package.json` is copied from the root manifest at build time, so the root bump
  requires `bun run build`; `release:check` compares a fresh build with the committed artifact and
  would fail on a stale manifest.
- **Changelog:** `[Unreleased]` holds one `### Changed` entry (the optional skills now ship in the
  npm package under `skills/`); promote it to `## [0.3.1] - 2026-12-20` and open a fresh empty
  `[Unreleased]`. The view examples are docs-only and stay out. `bun run changelog --check`
  validates ordering and headings.
- **Pinned reference:** only the CI example pin in `docs/agents.md` tracks the current version;
  move it to `@0.3.1`. Release notes and historical version statements stay.
- **Tarball shape:** 29 files — the previous 25 plus the three skill files from
  `ship-skills-in-npm` and `docs/images/vocab-view-servers-bars.png` from `view-readme-example`.
  `scripts/release.ts` `EXPECTED_FILES` already lists all 29.
- **Order:** verify → archive + commit → tag → gate → human publishes → release log → push. The
  tag is local until push so it can still be corrected; no pushes or publishes in this change.
  Archiving the release change on 2026-12-20 keeps the existing `2026-12-20` seal valid.
