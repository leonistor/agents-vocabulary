# agents-vocabulary site

Presentation landing page and docs handbook for `agents-vocabulary`, built with Astro + Starlight
and deployed to GitHub Pages at <https://leonistor.github.io/agents-vocabulary/>.

## Prerequisites

- Node ≥ 22.23.4 **or** Bun (Astro 7.5.2 requires it at build time; the published CLI itself
  still runs on Node ≥ 20.18).
- Root dependencies installed (`bun install` at the repository root) — the prebuild runs
  `vocab view` from `src/cli.ts` to generate the embedded pages.

## Commands

Run from `site/`:

```sh
bun install                 # install the site toolchain (astro + @astrojs/starlight, exact pins)
bun run dev                 # sync generated content, then serve with hot reload
bun run build               # sync, astro build, then check-links
bun run preview             # serve the built site/ dist/
bun run sync                # regenerate docs copies, images, view pages and data only
bun run check               # link/asset check over an existing dist/
```

## What is generated (not committed)

`bun run sync` runs as `predev` / `prebuild` and writes, all gitignored:

- `src/content/docs/docs/{method,agents,demo,changelog}.md` and `examples/*.md` — copies of the
  repo docs with frontmatter and rewritten relative links;
- `public/images/` — copied from `docs/images/`;
- `public/demo/servers-{treemap,pack,bars,heatmap}.html` — real `vocab view` output for
  `examples/servers`;
- `src/data/demo.json` and `src/data/examples.json` — structured data parsed from `docs/demo.md`
  and `examples/*/vocabulary.json`.

The canonical docs stay in the repository (`docs/`, `examples/`, `CHANGELOG.md`); change those,
never the generated copies. Site-authored docs pages and the landing page live in
`src/content/docs/` and `src/components/`.

## Deployment

`.github/workflows/site.yml` builds on pull requests and pushes, and deploys `main` to GitHub
Pages (source: GitHub Actions) with `withastro/action@v6` + `actions/deploy-pages@v5`.

<!-- temporary PR workflow check -->
