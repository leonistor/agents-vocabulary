# Working in this repository

`vocab` is a standalone CLI and method for vocabulary standardisation: one canonical word per
concept, a deterministic retired-word gate, a table generated from one config, a spread counter and
a Datamuse naming aid. The method is `docs/method.md`; usage and the config schema are `README.md`.
Read both before changing behaviour.

## Conventions

- **OpenSpec is the record.** `openspec/` exists; proposals, decisions, specs and tasks go in a
  change under `openspec/changes/`, never a scratch note. Validate with
  `openspec validate <name> --strict`. `openspec/config.yaml` holds project context and rules.
- **Zero runtime dependencies.** `typescript` and `@types/bun` are the only dev dependencies. Do not
  add a runtime package for what Bun or `node:` builtins already do.
- **`check`, `table` and `spread` are deterministic and offline.** Never add network calls, clocks or
  randomness to them. `synonyms` and `neighbours` are the only network calls: keyless Datamuse,
  10 s timeout, a clear error naming the query on failure.
- **Retired words stay one home.** The config's `retires` list is the source; the regex is derived.
  Plurals are derived by suffix rule and irregulars are listed explicitly beside the base; longest
  phrase wins on overlap. Do not reintroduce a hand-typed regex.
- **Allow entries are decisions.** Every `allow` entry needs a non-empty `reason`, a stale entry
  fails the check, and an empty corpus match is an error. Do not soften any of these to a warning.
- **Tests next to the behaviour.** `bun test` and `bun run typecheck` must pass; tests live in
  `test/`. Add a scenario-level test for a new rule, not just a helper test.
- **The method docs match the CLI.** `docs/method.md` is the recipe readers follow; when a command or
  flag changes, update it and `README.md` in the same change.

## Commands

```sh
bun install
bun test
bun run typecheck
bun run src/cli.ts check --config examples/demo/vocabulary.json
openspec status
openspec validate vocab-cli --strict
```
