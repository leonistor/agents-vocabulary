# Design

## Context

See `proposal.md` — Why. The repo already keeps one hand-written living document (`ROADMAP.md`), generates `STATUS.md` from `scripts/status.ts` (0 clean, 1 stale, 2 unavailable), runs `bun run status --check` in `.githooks/pre-commit`, and runs tests, typecheck, `openspec validate --all --strict` and `bun run status --check` in CI. `package.json` is `0.1.0`, not tagged or published; commits use Conventional Commit prefixes. The `changelog-generator` skill has been copied to `.opencode/skills/changelog-generator/` per the project-skills recipe and is available as drafting guidance, not runtime code.

## Goals / Non-Goals

**Goals:**

- A user-readable `CHANGELOG.md` in Keep a Changelog 1.1.0 shape and SemVer headings, seeded from real history without inventing a release.
- A deterministic, offline, zero-dependency validator that catches structural drift before commit and in CI.
- One keeping rule in `AGENTS.md`, `openspec/config.yaml` and `README.md` covering update, archive and release.

**Non-Goals:**

- Generating entries automatically from commits or inspecting commit messages in the check.
- Tagging, publishing, GitHub Releases, or compare-link footnotes.
- Verifying that a particular change added an entry — review and the documented rule handle that.

## Decisions

**D1 — Hand-written Keep a Changelog 1.1.0, drafted with the skill.** Entries are user-facing statements grouped under the six standard categories (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`). Commit history plus the project `changelog-generator` skill supply a draft; the author rewrites it in user-facing wording, mirroring the hand-written `ROADMAP.md` versus generated `STATUS.md` split. A commit generator would leak internal subjects and developer phrasing into a user-facing record. `[Unreleased]` stays at the top; `0.1.0` is cut only when the first version is tagged, matching `package.json`.

**D2 — Mirror `scripts/status.ts` as a pure validator.** `scripts/changelog.ts` exports a pure check function plus `main(options)` with injectable root, read, log and error callbacks so `test/changelog.test.ts` runs against temp directories without spawning. The CLI reads only `<root>/CHANGELOG.md`, uses `node:fs` only (no dependency), is deterministic and offline, and exits 0 valid, 1 findings, 2 unreadable input. `--check` is the documented read-only form; the command never writes.

**D3 — Fence-aware line scanner.** One pass classifies `#`/`##`/`###` headings outside fenced code blocks (backtick and tilde fences, same rules as the table scanner) while tracking the current section and line number; findings print as `CHANGELOG.md:<line>: <message>`. Rules are the spec's: single title, first and single `[Unreleased]`, release headings with real dates in strictly descending SemVer, only the six once-per-section categories, at least one bullet per category, at least one category per release, empty `[Unreleased]` allowed. Non-heading prose — intro, bullet continuations, link definitions — is ignored rather than parsed. Heading regexes: `## [x.y.z] - YYYY-MM-DD` with three non-negative integers and a date that round-trips as a UTC calendar day.

**D4 — Reuse the two existing guards.** `package.json` gains `"changelog": "bun scripts/changelog.ts"`. `.githooks/pre-commit` runs `bun run changelog --check` after `bun run status --check`, and `.github/workflows/ci.yml` gains a matching step. Both fail closed on non-zero exit. No new hook, workflow or config knob.

**D5 — Seed one `[Unreleased]` section.** The initial content covers user-facing work in existing commits — the CLI commands, method docs and examples, evaluation harness, public demo, and README — under `Added`, `Changed` and `Fixed`. No version heading is invented and no compare links are added before tags exist. Cutting a release rewrites `[Unreleased]` as `## [x.y.z] - YYYY-MM-DD`, inserts a fresh empty `[Unreleased]`, and matches `package.json`'s version; the skill drafts the next release notes from commits since the last tag.

**D6 — Docs carry the rule; README points to it.** `AGENTS.md` gains a changelog convention (update `[Unreleased]` for user-facing effects, omit refactors/tests/chores/docs-only edits, draft with the skill, release step); `openspec/config.yaml` archive guidance names the command and the update-at-archive rule; `README.md` links `CHANGELOG.md` and states the release step. The staged `.opencode/skills/changelog-generator/` lands as its own `chore:` commit per the recipe.

## Risks / Trade-offs

- [The validator cannot know a user-facing change omitted its entry] → the rule sits in `AGENTS.md` and OpenSpec archive guidance; reviewers check it like the roadmap seal.
- [Strict heading grammar rejects some Keep a Changelog variants (`v` prefixes, pre-release suffixes, non-ISO dates)] → this repo uses plain `MAJOR.MINOR.PATCH` and ISO dates; extend the validator deliberately when pre-releases are adopted.
- [Fenced code blocks in entries could hide or fake headings] → the scanner skips fenced code; test a fence containing heading-like lines.
- [Backfilled entries may misstate history] → seed only from a reviewed read of README and commits, keep entries short, and treat `[Unreleased]` as not yet a released record.
- [Guard cost] → one file read and line scan next to `bun test` and `openspec validate`; negligible.

## Migration Plan

None: `CHANGELOG.md` is new, no existing command changes behaviour, and no version is tagged. Rollback removes the new file, script, docs rule and hook/CI step.
