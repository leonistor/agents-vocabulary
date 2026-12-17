# Example: yazi

**Yazi** is a terminal file manager. Its Rust types and Lua API say `Folder`, while its README,
preset docs and parts of the Rust comments and strings still said *directory*.

The run gated `**/*.md` and `**/*.rs` (excluding `CHANGELOG.md`, assets, snapshots and the table
file). `vocab check` found 110 hits on 1495 files; `vocab spread` counted 133. The sweep edited 40
files and 74 lines — comments, doc comments and user-facing error strings ("Cannot overwrite a
folder", "No parent folder") — then appended the table to `AGENTS.md` and added the guard. After
the sweep `vocab check` was clean and spread was 55: the OS and Rust senses kept through the
twelve reasoned allow entries below.

- Full narrative and compare link: `docs/research/2026-12-17-public-repo-demo.md` in the main
  repository.
- This example: `vocabulary.json` (one term, twelve allow entries), a small sample contract under
  `openspec/`, and the generated table in `AGENTS.md`. The archive record keeps its retired word
  on purpose and is excluded by config.

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/yazi/vocabulary.json
bun run src/cli.ts table      --config examples/yazi/vocabulary.json
bun run src/cli.ts table --check examples/yazi/AGENTS.md --config examples/yazi/vocabulary.json
bun run src/cli.ts spread directory --config examples/yazi/vocabulary.json
```
