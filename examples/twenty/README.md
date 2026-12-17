# Example: twenty (Twenty CRM)

**Twenty** is an open-source CRM. Its documentation and icon dictionary call the record of a
business a **Company** and the record of a potential sale an **Opportunity**, while parts of the
getting-started and data-model docs still said *account* and *deal*.

The run gated `packages/twenty-docs/getting-started/core-concepts/**/*.mdx` and
`packages/twenty-docs/user-guide/data-model/**/*.mdx`. `vocab check` found 20 hits on 9 files
across the two directories (`deal` 11, `account` 10 by `vocab spread`); the sweep edited 9 `.mdx`
files, appended the generated table to `AGENTS.md`, and added `vocab-guard.sh`. After the sweep
`vocab check` was clean and spread had `deal` 0, `account` 2 — both the allow-listed **connected
account** sense, which is a linked mailbox, not a CRM company.

- Full narrative and compare link: `docs/research/2026-12-17-public-repo-demo.md` in the main
  repository.
- This example: `vocabulary.json` (two terms, two allow entries), a small sample contract under
  `openspec/`, and the generated table in `AGENTS.md`. The archive record keeps its retired words
  on purpose and is excluded by config.

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/twenty/vocabulary.json
bun run src/cli.ts table      --config examples/twenty/vocabulary.json
bun run src/cli.ts table --check examples/twenty/AGENTS.md --config examples/twenty/vocabulary.json
bun run src/cli.ts spread account deal --config examples/twenty/vocabulary.json
```
