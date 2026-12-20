# Example: traefik

**Traefik**'s documentation style guide already says to write **install configuration** and
**routing configuration** instead of *static configuration* and *dynamic configuration*, while
training and configuration reference pages still used the older pair.

The run gated `docs/content/**/*.md` (175 files). `vocab check` found 177 hits across 57 files;
`vocab spread` counted 63 + 114. The sweep replaced the pair across those pages (174 lines,
including headings and table cells) and appended the table to `AGENTS.md`. The style guide's rule
quoting the retired terms is the single allow entry, so after the sweep `vocab check` is clean and
both spread counts are 1.

- Full narrative and compare link: `docs/research/2026-12-17-public-repo-demo.md` in the main
  repository.
- This example: `vocabulary.json` (two terms, one allow entry), a small sample contract under
  `openspec/`, and the generated table in `AGENTS.md`. The archive record keeps its retired words
  on purpose and is excluded by config.

## Vocabulary table from `AGENTS.md`

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **install configuration** | the startup configuration set before Traefik runs (entrypoints, providers, global options); the code calls it static configuration | *static configuration* | user-facing docs use install configuration; code keeps static |
| **routing configuration** | the configuration produced at runtime by providers (routers, services, middlewares); the code calls it dynamic configuration | *dynamic configuration* | user-facing docs use routing configuration; code keeps dynamic |

Kept on purpose: the documentation style guide's rule quoting the retired pair. It is an allow entry with a reason, not an exemption. The retired pair stays in the archive record, which the config excludes.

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
      "canonical": "install configuration",
      "means": "the startup configuration set before Traefik runs (entrypoints, providers, global options); the code calls it static configuration",
      "retires": [
        "static configuration"
      ],
      "notes": "user-facing docs use install configuration; code keeps static"
    },
    {
      "canonical": "routing configuration",
      "means": "the configuration produced at runtime by providers (routers, services, middlewares); the code calls it dynamic configuration",
      "retires": [
        "dynamic configuration"
      ],
      "notes": "user-facing docs use routing configuration; code keeps dynamic"
    }
  ],
  "allow": [
    {
      "phrase": "Don't write \"static configuration\" or \"dynamic configuration\" in new text.",
      "reason": "the documentation style guide quotes the retired terms in its rule"
    }
  ]
}
```

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/traefik/vocabulary.json
bun run src/cli.ts table      --config examples/traefik/vocabulary.json
bun run src/cli.ts table --check examples/traefik/AGENTS.md --config examples/traefik/vocabulary.json
bun run src/cli.ts spread "static configuration" "dynamic configuration" --config examples/traefik/vocabulary.json
bun run src/cli.ts view --layout bars --config examples/traefik/vocabulary.json --out traefik-view.html
```

`traefik-view.html` is a self-contained page; open it in a browser.
