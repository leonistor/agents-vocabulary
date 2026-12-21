# Proposal

## Why

The roadmap asks where a `vocab` skill could be submitted among agent skill directories and
registries. Both skills now ship in the npm package under `skills/`, but npm installs files without
placing them in an agent's skill root, and the separate-skills research deliberately deferred
registry distribution to this item. Before any submission, the candidate venues need evidence:
format, review requirements, effort and whether each is live today.

## What Changes

- Add `docs/research/2026-12-21-skills-directory-submissions.md`: an inventory of skill
  directories and registries, each assessed on format, review requirements, effort and live status;
  a ranked shortlist with a recommended entry and rationale; and a submission checklist.
- No skill edits, no CLI change, no package or release-allowlist change and no spec delta: this
  produces findings for Leo's pick (`skip_specs: true`). Nothing is submitted from this change.

## Capabilities

None. Research only; no capability gets a delta. Layers touched: docs/research only. Out of scope:
creating or editing `skills/` files, adding any registry/marketplace entry, `package.json` or
release-allowlist changes, and the other research items on the roadmap.

## Impact

`docs/research/2026-12-21-skills-directory-submissions.md` (new), one `EXPECTED_FILES` line in
`scripts/release.ts` so the shipped doc passes the tarball allowlist, this change and regenerated
`STATUS.md`. The recommendation is a decision for Leo, not work done here; submission itself is a
separate, later change.
