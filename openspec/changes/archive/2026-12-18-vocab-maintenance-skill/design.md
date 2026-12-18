# Design

## Context

See proposal.md — Why. The researched split in `docs/research/2026-12-18-separate-skills.md`
already fixes the maintenance skill's boundary, triggers, allowed changes and never-do rules, and
Agent Skills requires `name` (matching the folder) and `description` frontmatter. The repo has no
`skills/` directory today; its only tracked skill is `.opencode/skills/changelog-generator/SKILL.md`.

## Goals / Non-Goals

**Goals:**
- A portable maintenance skill that works from any agent root once copied, and invokes `vocab` on PATH.
- Guidance that carries judgement and routing; the schema and method stay in README and `docs/method.md`.
- Install instructions in `docs/agents.md`, a changelog record, and a read-only retest on `servers`
  and `siterr`.

**Non-Goals:**
- Shipping skills in the npm package or deciding registry distribution.
- CLI, config schema or spec changes; the other three skills; editing the global `vocab` skill.
- Scripts, network calls or runtime dependencies.

## Decisions

- **Skill home is `skills/vocab-maintenance/`.** This is the vendor-neutral source layout the
  research proposed; users copy it to their agent's root (`.claude/skills/`, `.agents/skills/` or
  `.opencode/skills/`). Alternative considered: `.opencode/skills/vocab-maintenance/` (repo
  precedent, auto-loads in OpenCode here) — dropped because the maintenance skill is a distributable
  product artifact, not this repo's own tooling, and the earlier sketch of that path was not an
  intentional preference.
- **Two files: `SKILL.md` plus `references/gate-rules.md`.** `SKILL.md` stays under 500 lines and
  holds the triggers, hard rules, triage flow, standard edits and guard wiring; `gate-rules.md`
  holds the exact matching, validation and failure details as an operational reference. Both point
  to README/`docs/method.md` instead of copying the schema or method.
- **Frontmatter uses only Agent Skills spec fields** (`name`, `description`, `license: MIT`), so one
  copy works across Claude Code, Codex and OpenCode. `name` matches the folder; the description
  states the triggers.
- **Invoke `vocab` on PATH, never `~/work/vocab`.** Preserves the runtime-portability decision; if
  the command is missing, the skill tells the user to install `agents-vocabulary` rather than
  pointing at a checkout. Deterministic commands stay offline; `synonyms`/`neighbours` remain
  candidate prompts and gate inputs never.
- **Wording covers kept senses without tuning to the current eval rubric.** Skill runs emitted
  empty `allow` lists where a kept sense needs an exact phrase with a concrete reason; the skill says
  so directly. The rubric conflates kept senses with competing names, so wording is not tuned to its
  score until the eval follow-up fixes the fixture.
- **No scripts, no network, no runtime dependency.** A portable skill only needs prompt text;
  scripts would add an install contract and Datamuse is not needed for maintenance.
- **Not shipped in the npm package.** `scripts/release.ts` enforces an exact tarball allowlist and
  npm has no install hook for three agent roots; distribution is deferred to the skills-directory
  submissions work. `package.json` `files` and the release allowlist stay untouched.
- **Read-only retest uses a before/after diff.** Both `servers` and `siterr` carry uncommitted
  migration edits on `main`, so the retest runs only `vocab check` and `vocab table --check
  AGENTS.md` and compares `git status --short` and `git diff` before and after (or uses a temporary
  copy). `--write` is not run in place.

## Risks / Trade-offs

- [Users may expect the skill to auto-load from this repo] → `docs/agents.md` states the copy roots;
  the README and changelog name the skill path. Distribution is a later, separate decision.
- [Reference doc drifts from CLI behaviour] → `references/gate-rules.md` states only rules already
  in `openspec/specs/vocabulary-gate/spec.md`, `vocabulary-table/spec.md`, README and `src/`, and
  the tasks include cross-checking each claim against them.
- [A vague allow entry passes validation but papers over a sweep] → the skill requires an exact
  boundary-delimited phrase and a reason naming the decision or the kept sense, not a blanket file
  or word exemption.
