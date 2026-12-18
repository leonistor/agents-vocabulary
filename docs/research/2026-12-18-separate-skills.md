# Separate agent skills

Second roadmap task. The current global `vocab` skill at `~/.config/opencode/skills/vocab/SKILL.md`
is a 35-line catch-all that hard-codes `~/work/vocab` (`:9-10`, `:35`) and mixes all four proposed
jobs. This note proposes the split, boundaries and distribution; implementation awaits Leo's pick.

## What exists today

- The global skill covers suggestions (`synonyms`/`neighbours`, collision reading, "aid not evidence",
  `:15-25`), maintenance (`check`/`table --check`/`--write` semantics, `:29-32`) and one line of
  evaluate-repo (`spread`, `:33`). It is missing the project's hard rules: every `allow` entry needs a
  reason, kept-sense guidance, "never hand-edit the table", and any setup steps.
- `docs/agents.md:69-80` already states the optional-skill boundary and the three install roots;
  `openspec/config.yaml:16` records "a skill, not an MCP server"; `ROADMAP.md` refuses an LLM in the
  blocking gate and file-level suppressions.
- Skills are portable directories: required `name` (kebab-case, matching the folder) and `description`
  in `SKILL.md`, optional `license`/`compatibility`/`metadata`, body under 500 lines, `references/`
  for detail. — <https://agentskills.io/specification>

## Install paths (official docs)

| Agent | Personal | Project | Invocation |
| --- | --- | --- | --- |
| Claude Code | `~/.claude/skills/<id>/SKILL.md` | `.claude/skills/<id>/SKILL.md` | auto from description, or `/<id>` — <https://code.claude.com/docs/en/skills> |
| Codex | `~/.agents/skills/<id>/SKILL.md` | `.agents/skills/<id>/SKILL.md` | `$<id>`, `/skills`, or implicit — <https://learn.chatgpt.com/docs/build-skills> |
| OpenCode | `~/.config/opencode/skills/<id>/SKILL.md` | `.opencode/skills/<id>/SKILL.md` | `@<id>` or the `skill` tool — <https://opencode.ai/docs/skills/> |

OpenCode also reads `.claude/skills` and `.agents/skills`; precedence is built-ins → `.claude` →
`.agents` → global OpenCode → project `.opencode`. Avoid duplicate IDs across roots. Keep frontmatter
to spec fields so one source works everywhere.

## Boundaries

| Skill | Trigger and inputs | May change | Never | Commands |
| --- | --- | --- | --- | --- |
| `vocab-maintenance` | Config/table/gate drift, a failing check, a new term or exception. | `vocabulary.json` terms, retired words, `allow` with reasons, `exclude`; regenerate the table with `--write`; wire checks into tests/CI. | Hand-edit the generated table; reasonless or file-level exemption; hand-typed regex; soften stale-allow or empty-corpus to warnings; touch archives or research records. | `vocab check`, `vocab table`, `--check`, `--write` |
| `vocab-setup` | "Adopt vocab in this repo"; optional existing glossary. | Add `vocabulary.json`, add `## Vocabulary`, paste `vocab table` output **once**, add a script/CI job. | Call `--write` first (it errors without an existing table); put the table file in `corpus`; call `vocab init` (not implemented). | `vocab table`, then both checks |
| `vocab-evaluate-repo` | "Measure before/after a sweep"; words and repo tree. | A report with numbers for a proposal; no file edits. | Treat counts as gate evidence or as a target of zero; subtract `allow`; use `corpus` as the scan scope; reuse handoff numbers instead of re-measuring. | `vocab spread <word>...` twice, optionally `vocab check` |
| `vocab-suggestions` | Naming/collision question before a word is written. | Proposed candidates, collision warnings, and **draft** kept-sense `allow` phrases with reasons for human approval. | Feed Datamuse output into the gate; decide from general English which project sense survives; write config silently; call a network aid from a deterministic command. | `vocab synonyms`, `vocab neighbours`, normal file reads |

The skill-eval findings shape the wording: every run missed the *plot* and *member* clusters because
of legitimate kept senses (`bed`, `account`), and skill runs often emitted `allow: []` where the
method expects an exact phrase plus a reason (`docs/research/2026-12-16-skill-eval.md:41-46,74-76`).
The score effect was small (alias coverage 44/56 → 45/56; composite 0.736 → 0.741), so do not tune
the skill to that rubric before it is fixed.

## Distribution

`package.json:10-16` ships `bin`, `src`, `docs`, `README.md`, `LICENSE`; `scripts/release.ts:15-33`
allowlists exact tarball paths, and `:104-117` fails on unexpected files. npm has no install hook to
place skills into three different agent roots, and releases are immutable. **Recommendation: do not
ship skills in the npm package yet.** Keep them in this repo as source and document copy commands;
the separate "Skills directory submissions" roadmap item is where registry distribution gets decided.
If they later ship, update both `files` and `EXPECTED_FILES`. The no-MCP decision stays: these are
prompt/shell skills, and an MCP SDK would add a runtime dependency.

## Recommended order (for Leo's pick)

1. **`vocab-maintenance` first** — highest recurrence and judgement content; half a day, no scripts,
   no network, one `references/gate-rules.md`.
2. **`vocab-suggestions` second, after the eval follow-up** — needs the kept-sense wording fixed and a
   paid rerun before its guidance is trustworthy; half a day plus the eval.
3. **`vocab-setup`** — `docs/agents.md` already carries the steps; a thin skill adds little. About two
   hours as a doc-only pointer; do not implement `vocab init` inside a skill.
4. **`vocab-evaluate-repo` last** — essentially `vocab spread` twice; a paragraph in
   `docs/method.md` may be enough. One to two hours.

All four must invoke `vocab` on PATH, never `~/work/vocab`, so they survive the runtime-portability
work (`docs/research/2026-12-18-runtime-portability.md`).

Proposed layout if they become repo source:

```
skills/
  vocab-maintenance/SKILL.md        # + references/gate-rules.md
  vocab-suggestions/SKILL.md        # + references/collision-checks.md
  vocab-setup/SKILL.md              # thin, links docs/agents.md
  vocab-evaluate-repo/SKILL.md      # thin, links docs/method.md
```
