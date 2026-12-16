# Tasks

## 1. README

- [x] 1.1 Human-first README — layer: docs. Rewrite `README.md` with what/why, benefits, method summary, real glossaries, cookbook link in the public opencode profile, install, config, commands, development. Verify: every command exists and matches the CLI, and links resolve.
- [x] 1.2 Release shape and validation wording — layer: docs. Reflect the Bun package status/definition of released and the hardening validation/matching rules. Verify: README matches `package.json` and the hardened behaviour.

## 2. Examples

- [x] 2.1 `examples/siterr` — layer: examples. Add project summary, `vocabulary.json` from the siterr glossary, sample corpus + excluded archive record, generated `AGENTS.md`. Verify: `vocab check --config examples/siterr/vocabulary.json` and `table --check examples/siterr/AGENTS.md --config ...` exit 0.
- [x] 2.2 `examples/servers` — layer: examples. Add project summary, `vocabulary.json` from the servers glossary, sample corpus + excluded archive record, generated `AGENTS.md`. Verify: same two commands exit 0 for `examples/servers`.
- [x] 2.3 Examples regression test — layer: test. Add `test/examples.test.ts` running `check` and `table --check` for both examples. Verify: `bun test` passes.

## 3. Integration

- [x] 3.1 Full verification — layer: test. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run status --check`. Verify: all exit 0.

## Workflow follow-up

- Archive after checks; regenerate `STATUS.md` and commit archive + status together.
