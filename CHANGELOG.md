# Changelog

All notable changes to `vocab` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.1] - 2026-12-20

### Changed

- The optional `vocab-maintenance` and `vocab-view` agent skills now ship in the npm package under `skills/`; copy them from `node_modules/agents-vocabulary/skills/` (or `$(npm root -g)/agents-vocabulary/skills/` for a global install) into your agent's skill directory. npm installs the files but never copies them into a skill root.

## [0.3.0] - 2026-12-20

### Added

- `skills/vocab-maintenance/SKILL.md` and `references/gate-rules.md`: an optional agent skill for maintaining a vocabulary standard — triaging `vocab check` failures and table drift, changing terms and reasoned `allow` entries, and wiring the guard into tests or CI. Available in the repository under `skills/`, not shipped in the npm package.
- `vocab view`: a read-only, offline, deterministic HTML picture of a vocabulary from its config corpus — treemap (default), circle packing, stacked bars and heatmap layouts — with kept retired senses separated from drift, zero-mention terms and unlinked allow entries noted, and `--json` for the derived model. Adds `d3-hierarchy@3.1.3` as the package's single runtime dependency.
- `skills/vocab-view/SKILL.md`: an optional, copy-only agent skill for running and reading `vocab view`; not shipped in the npm package.

## [0.2.0] - 2026-12-18

### Changed

- The published CLI runs on Node ≥ 20.18 without Bun: the bin uses a `node` shebang and imports compiled JS from `dist/`, while `check`, `table` and `spread` stay offline and deterministic. Versions 0.1.x remain Bun-only and immutable.
- `bun run release:check` now verifies the committed build is current and runs the installed `vocab help` under `node`, so a Bun-only shebang or stale artifact cannot ship.

## [0.1.1] - 2026-12-18

### Added

- `docs/agents.md`: a vendor-neutral setup guide for adopting `vocab` with Claude Code, Codex and OpenCode, with an `AGENTS.md` snippet, CI guard and troubleshooting notes.
- `bun run release:check`: a fail-closed local gate over the working tree, version tag, changelog, exact tarball file list and an installed `vocab help` smoke test. It never publishes or edits `package.json`.
- `docs/release.md`: what npm publishes permanently, the recovery ladder, the Bun-only caveat and the human steps before `npm publish`, with primary-source links.

### Changed

- The README opens with a Wittgenstein epigraph on the limits of language.

## [0.1.0] - 2026-12-18

### Added

- `vocab check` gate: fails offline on retired words in a contract corpus and on stale `allow` entries, with `--json` output.
- `vocab table` renders the vocabulary table from `vocabulary.json`; `--check` verifies a contract file and `--write` updates its table in place.
- `vocab spread` counts each query across the tree, case-insensitively and with derived plurals, grouped by top-level directory.
- `vocab synonyms` and `vocab neighbours` naming aid backed by keyless Datamuse — the only network commands.
- Vocabulary standardisation method in `docs/method.md`, a human-first `README.md` with a worked diagram, and adapted real glossaries for Twenty CRM, Yazi, FastAPI, Traefik and the servers fleet plus a runnable demo fixture under `examples/`.
- Repository tooling: `bun run status` generates `STATUS.md` from OpenSpec, `ROADMAP.md` carries the `roadmap_through:` seal, and CI plus a pre-commit hook guard them.
- Skill-quality evaluation harness under `eval/` and a public-repo demo summary in `docs/demo.md`.

### Changed

- The package is named `agents-vocabulary` (the npm name `vocab` is taken); the `vocab` CLI command is unchanged.
- Configuration validation is closed-world: unknown keys, duplicate canonical terms or retired phrases, a retired phrase equal to a canonical term, a blank allow reason and embedded CR/LF in table cells are rejected; `means`, `notes` and `retires` are trimmed.
- `vocab spread` skips binary files detected by a NUL byte or invalid UTF-8, and orders output deterministically without locale-sensitive sorting.
- `vocab table --write` writes atomically, preserves line endings and leaves matching files untouched.
- CLI arguments: `--flag=value` is accepted, flags are validated per command, missing-file errors are friendly, and printed hits normalise whitespace while JSON keeps the raw word.

### Fixed

- The npm package keeps its `vocab` binary: the `bin` entry points to a JavaScript launcher instead of the TypeScript entry, which npm strips on publish.
- Retired words, allow phrases and spread queries use Unicode-aware whole-term boundaries, so accented terms and symbols such as `C++` match while `cat` no longer matches inside `caté`; blank spread queries are rejected.
- Allow entries now permit only their whole boundary-delimited phrase, so a phrase cannot permit a hit inside a longer word.
- Vocabulary-table lookup now ignores vocabulary-shaped tables inside fenced or indented code blocks instead of mistaking examples for the real table.
- Datamuse failures, including malformed responses or result items, exit 1 naming the query.
