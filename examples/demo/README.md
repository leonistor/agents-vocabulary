# Example: demo

A tiny runnable fixture for the CLI and the method: four terms (**blueprint**, **mold**,
**specimen**, **view**) with one allow entry, a small sample contract under `openspec/`, and the
generated table in `AGENTS.md`. The archive record keeps its retired words on purpose and is
excluded by config.

The [`examples/`](..) folder also carries five vocabularies adapted from public projects.

## Vocabulary table from `AGENTS.md`

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **blueprint** | the third-party design artifact a mold is morphed from | *design source* | upstream names survive in paths and records |
| **mold** | the design-authoring unit: molds/<name>/ | *theme*, *design package*, *template* | records keep their words |
| **specimen** | a mold's synthetic content | *demo content*, *sample content* |  |
| **view** | a mapping's renderer for one realm page | — |  |

Kept on purpose: `docs/research/**` and the archive keep the words they were written with.

## `vocabulary.json`

```json
{
  "corpus": ["openspec/**/*.md"],
  "exclude": ["openspec/changes/archive/**"],
  "terms": [
    {
      "canonical": "blueprint",
      "means": "the third-party design artifact a mold is morphed from",
      "retires": ["design source"],
      "notes": "upstream names survive in paths and records"
    },
    {
      "canonical": "mold",
      "means": "the design-authoring unit: molds/<name>/",
      "retires": ["theme", "design package", "template"],
      "notes": "records keep their words"
    },
    {
      "canonical": "specimen",
      "means": "a mold's synthetic content",
      "retires": ["demo content", "sample content"]
    },
    {
      "canonical": "view",
      "means": "a mapping's renderer for one realm page"
    }
  ],
  "allow": [
    {
      "phrase": "not from a template literal",
      "reason": "JavaScript term, not the retired design concept"
    }
  ]
}
```

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/demo/vocabulary.json
bun run src/cli.ts table      --config examples/demo/vocabulary.json
bun run src/cli.ts table --check examples/demo/AGENTS.md --config examples/demo/vocabulary.json
bun run src/cli.ts spread template --config examples/demo/vocabulary.json
bun run src/cli.ts view --layout bars --config examples/demo/vocabulary.json --out demo-view.html
```

`demo-view.html` is a self-contained page; open it in a browser.
