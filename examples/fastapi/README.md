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

## Vocabulary table from `AGENTS.md`

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **path operation** | a FastAPI handler declared for a path plus an HTTP method (or a WebSocket), with a path operation decorator | *endpoint* | kept synonym mentions and external URLs are allow entries; the release notes and OTLP telemetry docs are out of corpus |

Kept on purpose: the deliberate synonym mentions in the tutorial and editor-support docs ("also known as: endpoints, routes", "routes, endpoints", commonly called an "endpoint" or a "route") and the external Starlette URL. Each is an allow entry with a reason, not an exemption. `endpoint` stays in the archive record, which the config excludes.

## `vocabulary.json`

```json
{
  "corpus": [
    "openspec/**/*.md"
  ],
  "exclude": [
    "openspec/changes/archive/**"
  ],
  "terms": [
    {
      "canonical": "path operation",
      "means": "a FastAPI handler declared for a path plus an HTTP method (or a WebSocket), with a path operation decorator",
      "retires": [
        "endpoint"
      ],
      "notes": "kept synonym mentions and external URLs are allow entries; the release notes and OTLP telemetry docs are out of corpus"
    }
  ],
  "allow": [
    {
      "phrase": "also known as: endpoints, routes",
      "reason": "deliberate synonym tooltip on the definition of path"
    },
    {
      "phrase": "routes, endpoints",
      "reason": "deliberate synonym tooltip in the editor-support docs"
    },
    {
      "phrase": "commonly called an \"endpoint\" or a \"route\"",
      "reason": "explains the common synonyms to the reader"
    },
    {
      "phrase": "starlette.dev/endpoints",
      "reason": "external Starlette documentation URL"
    }
  ]
}
```

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/fastapi/vocabulary.json
bun run src/cli.ts table      --config examples/fastapi/vocabulary.json
bun run src/cli.ts table --check examples/fastapi/AGENTS.md --config examples/fastapi/vocabulary.json
bun run src/cli.ts spread endpoint --config examples/fastapi/vocabulary.json
bun run src/cli.ts view --layout bars --config examples/fastapi/vocabulary.json --out fastapi-view.html
```

`fastapi-view.html` is a self-contained page; open it in a browser.
