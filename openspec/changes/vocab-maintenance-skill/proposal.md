# Proposal

## Why

The roadmap's four-skill split is researched, and the global `vocab` skill today is a 35-line
catch-all hard-coded to `~/work/vocab` that omits the project's hard rules (reasoned allow entries,
kept senses, never hand-edit the generated table). Maintenance — config, table and gate drift, a
failing check, a new term or exception — has the highest recurrence and judgement content, so its
skill comes first.

## What Changes

- Add `skills/vocab-maintenance/SKILL.md` and `skills/vocab-maintenance/references/gate-rules.md`:
  triage a failing `vocab check` or a drifted table, change terms and reasoned `allow` entries,
  and wire the guard into tests or CI. It invokes `vocab` on PATH, uses no scripts and stays
  offline.
- Link the skill and its copy/install roots from `docs/agents.md` without restating the config
  schema or method.
- Record the skill under `## [Unreleased]` in `CHANGELOG.md`.
- Keep the skill out of the npm package: `package.json` `files` and the release tarball
  allowlist stay untouched. No runtime dependency.

## Capabilities

No capability gets a delta. A skill is guidance, not CLI behaviour; `vocabulary-gate` and
`vocabulary-table` already define what the commands must do. Out of scope: the other three skills
(`vocab-suggestions`, `vocab-setup`, `vocab-evaluate-repo`), npm or registry distribution, any CLI
or config schema change, and the global `~/.config/opencode/skills/vocab` skill.

## Impact

New `skills/vocab-maintenance/SKILL.md` and `skills/vocab-maintenance/references/gate-rules.md`;
updated `docs/agents.md`, `CHANGELOG.md`, this change and regenerated `STATUS.md`. No code,
dependency, spec or package-shape changes. The read-only retest on `servers` and `siterr` must
leave both trees unchanged.
