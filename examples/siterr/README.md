# Example: siterr

**siterr** is a website generator: pick an Astro design mold, supply a brand catalog, content and
assets, and render a standalone Astro + CaretCMS site into another directory. It carries 113
third-party design sources, realm presets and a layered generator.

The vocabulary standardisation came from `mold-catalogue-migration` and
`blueprint-vocabulary` (2026-12-13). Before the sweep, *template* named three different things:
the third-party design before morphing, the design-authoring unit, and the page skeleton; *theme*,
*design package* and *meta-template* circled the same artifact. The table below fixes one word per
concept and retires the rest from live code, specs and docs — records and the JavaScript term
"template literal" keep their words through `allow` entries with reasons.

- Full narrative: `docs/method.md` in the main repository.
- This example: `vocabulary.json` (14 terms), a small sample contract under `openspec/`, and the
  generated table in `AGENTS.md`. The archive record under `openspec/changes/archive/` keeps its
  retired words on purpose and is excluded by config.

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/siterr/vocabulary.json
bun run src/cli.ts table      --config examples/siterr/vocabulary.json
bun run src/cli.ts table --check examples/siterr/AGENTS.md --config examples/siterr/vocabulary.json
bun run src/cli.ts spread template --config examples/siterr/vocabulary.json
```

The four unchanged terms from the original table (`brand kit`, `layer`, `site`, `render`) carry no
retirement and stay as ordinary English.
