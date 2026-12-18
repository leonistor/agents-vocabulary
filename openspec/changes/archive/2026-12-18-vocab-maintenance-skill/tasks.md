# Tasks

## 1. Skill files

- [x] 1.1 Write `skills/vocab-maintenance/SKILL.md` — layer: docs. Add the maintenance skill with spec-only frontmatter (`name` matching the folder, trigger description), hard rules, triage table, standard edits, guard wiring and detail pointer; verify: under 500 lines, no `~/work` or checkout path, every command matches `vocab help`.
- [x] 1.2 Write `skills/vocab-maintenance/references/gate-rules.md` — layer: docs. Record matching, closed-world validation, failure messages, table check/write semantics and `spread` caveats with a worked allow entry; verify: every claim is cross-checked against `openspec/specs/vocabulary-gate/spec.md`, `openspec/specs/vocabulary-table/spec.md`, `src/` and README, and no requirement contradicts the specs.

## 2. Docs and record

- [x] 2.1 Add the skill pointer — layer: docs. In `docs/agents.md` § "Optional skill, no MCP server", link `skills/vocab-maintenance/SKILL.md` and name the copy roots (one copy across roots); verify: linked paths resolve and the schema and method are not repeated.
- [x] 2.2 Record the skill in `CHANGELOG.md` — layer: docs. Add an `Added` bullet under `## [Unreleased]` naming the skill and its not-in-npm status; verify: `bun run changelog --check` exits 0.

## 3. Verification

- [x] 3.1 Read-only retest on `servers` and `siterr` — layer: repo. Record `git status --short` and `git diff` before and after running the skill's commands (`vocab check` and `vocab table --check AGENTS.md`) in each repo; verify: both checks exit 0 and both repos' status and diff are unchanged.
- [x] 3.2 Repo checks — layer: repo. Run `bun test`, `bun run typecheck`, `bun run changelog --check`, `bun run status --check` and `openspec validate --all --strict`; verify: all exit 0 and `npm pack --dry-run --json` lists no `skills/` file.
- [x] 3.3 Commit the implementation — layer: repo. Commit the skill, docs, changelog and this change; verify: `bun run release:check` exits 0 on the clean tree and reports no skill file in the tarball.

## Workflow follow-up

- Archive `vocab-maintenance-skill` after the work is committed; a same-day archive needs no `roadmap_through:` edit under the date-prefix seal (`2026-12-18-changelog`).
- Remove the completed "Build `vocab-maintenance` skill." item from `ROADMAP.md` § Next, regenerate `STATUS.md` with `bun run status`, and commit the archive, roadmap and status together.
