# Tasks

## 1. Research

- [x] 1.1 Catalog registries — layer: research. Investigate CLI-install skill catalogs (skills.sh,
  agentskills.io) and report format, review gate, effort and live status with URLs; verify: each
  claim cites a primary URL and uncertainty is flagged.
- [x] 1.2 Vendor venues — layer: research. Investigate Claude Code marketplace/directories, Codex
  skills and other official vendor lists; verify: each row cites primary docs and distinguishes
  self-hosted marketplace from official listing.
- [x] 1.3 Community venues — layer: research. Investigate awesome lists and adjacent marketplaces;
  verify: each row has a repo/URL, recent-activity evidence and a scope-fit judgement for `vocab`.
- [x] 1.4 Findings note — layer: docs. Reconcile the three lanes into
  `docs/research/2026-12-21-skills-directory-submissions.md` with a comparison table, ranked
  shortlist, recommended entry and submission checklist; verify: no skill, package or release file
  was edited.

## 2. Verification

- [x] 2.1 Checks — layer: repo. Run `bun run status --check`, `openspec validate --all --strict`,
  `bun run changelog --check` and `bun run release:check` (tarball allowlist); verify: all pass,
  with only the expected clean-tree finding before commit.

## Workflow follow-up

- Archive the change, advance `roadmap_through:` in `ROADMAP.md` to the archive's date prefix,
  drop the delivered item from Next, and regenerate `STATUS.md`.
