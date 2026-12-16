# vocab-cli

## 1. Scaffold

- [x] 1.1 Repo scaffold — layer: repo. Initialise git, OpenSpec (`openspec init --tools none`), `package.json`, `tsconfig.json`, `.gitignore`, and the OpenSpec project config. Verify: `openspec status` resolves the change; `package.json` has no `dependencies` and only `@types/bun` and `typescript` as dev dependencies.
- [x] 1.2 OpenSpec artifacts — layer: docs. Author proposal, design, four capability specs, tasks. Verify: `openspec validate vocab-cli --strict` exits 0.

## 2. Core (src)

- [x] 2.1 Config loader and validator — layer: src. Parse `vocabulary.json`; validate corpus, exclude, root, terms, allow (blank reason, duplicates); default config path. Verify: unit tests in `test/config.test.ts`.
- [x] 2.2 Retired-pattern engine and check — layer: src. Derive plural alternations, longest-first regex, word boundaries, allow ranges, stale entries, line numbers. Verify: unit tests in `test/patterns.test.ts`.
- [x] 2.3 Corpus reader — layer: src. Expand corpus globs under root, apply exclude globs, error on empty match. Verify: CLI test `check fails when the corpus matches no files`.
- [x] 2.4 Table render/check/write — layer: src. Render the four-column table; find a matching table in a markdown document; report drift; replace the block in place. Verify: unit tests in `test/table.test.ts`.
- [x] 2.5 Spread counter — layer: src. Walk the tree skipping default directories, respect exclude globs, count case-insensitively with derived plural, group by top-level tree. Verify: unit tests in `test/spread.test.ts`.
- [x] 2.6 Datamuse client — layer: src. Build `rel_syn`/`ml` URLs with limit, fetch with timeout, clear errors. Verify: unit test for URL and live smoke run.

## 3. CLI (cli)

- [x] 3.1 Argument parser and commands — layer: cli. `check`, `table`, `spread`, `synonyms`, `neighbours`, `help`; `--config`, `--json`, `--limit`, `--check`, `--write`; exit codes and messages. Verify: integration tests in `test/cli.test.ts`.
- [x] 3.2 Live check against the siterr corpus — layer: cli. Run `vocab check` with a temporary config rooted at `~/work/siterr` covering the current table and allow-list. Verify: exits 0 with `12 files, 5 allow entries — clean`.

## 4. Tests and validation (test)

- [x] 4.1 Suite and typecheck — layer: test. `bun test` and `bun run typecheck` pass from a clean checkout state. Verify: both exit 0.

## 5. Documentation (docs)

- [x] 5.1 README, method and AGENTS.md — layer: docs. CLI reference and config schema in `README.md`; the recipe in `docs/method.md`; project conventions in `AGENTS.md`. Verify: commands and paths in the docs match the CLI.
- [x] 5.2 Opencode pointer and skill — layer: docs. Cookbook recipe becomes a pointer to `~/work/vocab`; add a thin skill for the naming lookup. Verify: links resolve; skill frontmatter parses.
- [x] 5.3 Migration notes — layer: docs. Add a note in `siterr` and `servers` AGENTS.md asking to migrate to `vocab` after release. Verify: no test in either repo changes; notes visible in `git diff`.

## 6. Close

- [x] 6.1 Final checks — layer: repo. `bun test`, `bun run typecheck`, `openspec validate vocab-cli --strict`; update task checkboxes. Verify: all exit 0.
