# Example: fastapi

**FastAPI**'s tutorials and docs call a handler declared for a path plus an HTTP method a **path
operation**, while release notes, telemetry docs and older tutorial lines still said *endpoint*.

The run gated `docs/en/docs/**/*.md` (157 files), excluding the release notes, OTLP telemetry
docs, other locales and the code tree. `vocab check` found 20 hits on 11 files; with the config's
exclusions `vocab spread endpoint` was 24. The sweep edited 11 docs files (`endpoint` → `path
operation`; redundant "path operation" parentheticals removed) and appended the table to a new
`AGENTS.md`. After the sweep `vocab check` was clean and spread was 4 — the four allow entries:
three deliberate synonym mentions for readers and the external Starlette URL.

- Full narrative and compare link: `docs/research/2026-12-17-public-repo-demo.md` in the main
  repository.
- This example: `vocabulary.json` (one term, four allow entries), a small sample contract under
  `openspec/`, and the generated table in `AGENTS.md`. The archive record keeps its retired word
  on purpose and is excluded by config.

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/fastapi/vocabulary.json
bun run src/cli.ts table      --config examples/fastapi/vocabulary.json
bun run src/cli.ts table --check examples/fastapi/AGENTS.md --config examples/fastapi/vocabulary.json
bun run src/cli.ts spread endpoint --config examples/fastapi/vocabulary.json
```
