# Proposal

## Why

The project has no presentation website: its proof, visuals and docs live in a 366-line README
and repo files, and GitHub Pages is unused (`has_pages: false`). A reader who arrives from npm or
GitHub has no single page that shows the problem, the method on real repositories, the four
`vocab view` layouts and a searchable handbook. The research note
[`docs/research/2026-12-20-presentation-website.md`](../../../../docs/research/2026-12-20-presentation-website.md)
compares documentation generators, proposes the site structure, layout and logo/favicon, and was
agreed in review on 2026-12-20 (Astro + Starlight, project-page URL, landing + docs handbook,
homepage swap, and logo option A — the treemap mark).

## What Changes

- Add a presentation site and docs handbook under top-level `site/`, built with **Astro 7.5.2 +
  Starlight 0.43.3** (exact pins in `site/package.json` with its own `site/bun.lock`, never
  published), configured for `site: https://leonistor.github.io` and
  `base: '/agents-vocabulary/'`.
- Landing page `/` (`template: splash`, custom sections): hero with the tagline, install command
  and actions; the naming-drift problem; four "how it works" steps with real config, table,
  `vocab check` and `vocab spread` artifacts; a live embed of the generated `vocab view` pages
  for `examples/servers`; the nine-repository demo table; six real-glossary cards; feature cards;
  quick start; footer.
- Docs section `/docs/...`: site-authored Getting started, Config, Commands and Viewing the
  vocabulary pages, plus synced copies of `docs/method.md`, `docs/agents.md`, `docs/demo.md`,
  `CHANGELOG.md` and the `examples/*/README.md` pages generated at prebuild by
  `site/scripts/sync-docs.ts` (frontmatter added, relative links rewritten); sidebar navigation
  and built-in Pagefind search.
- Logo and favicon from the agreed treemap mark
  (`docs/research/assets/2026-12-20-presentation-website/mark-a-treemap.svg`): header logo,
  `favicon.svg`, 16/32/48 PNG favicons and a 180px apple-touch icon; the existing 1280×640 social
  preview stays unchanged.
- Theme CSS over the `vocab view` tokens (slate canvas, Okabe–Ito term palette, drift red, system
  font stack, ~1180px content width) with light/dark variants; responsive layout.
- Add `.github/workflows/site.yml`: build the site on pull requests and pushes, deploy `main` to
  GitHub Pages with `withastro/action@v6` + `actions/deploy-pages@v5`; enable Pages with source
  **GitHub Actions**.
- Point the project's homepage at the site: `package.json` `homepage` →
  `https://leonistor.github.io/agents-vocabulary/` (rebuilt `dist/package.json`), the pinned
  expectation in `test/package.test.ts`, a README link, and the GitHub About website field via
  `gh repo edit`.
- Update the repo bookkeeping for a new shipped research note and site: add
  `docs/research/2026-12-20-presentation-website.md` to `EXPECTED_FILES` in
  `scripts/release.ts` (the logo/favicon previews and sources under `docs/research/assets/`
  stay excluded), mark the research note agreed with the chosen mark, and add `site/dist/` and
  `site/.astro/` to `.gitignore` (the root `dist/` stays committed for npm).

## Capabilities

No spec delta (`skip_specs: true`): the site, its theme, deployment workflow and homepage links
are documentation and repository tooling; no CLI command, config field, check result or method
behaviour changes. Out of scope: a custom domain, versioned docs, a blog, analytics or cookies,
replacing `README.md` or npm, any CLI code change, an npm version bump or publish, and changing
the GitHub social preview.

## Impact

New `site/` directory and `.github/workflows/site.yml`; edits to `.gitignore`, `package.json`,
`dist/package.json`, `test/package.test.ts`, `README.md`, `scripts/release.ts`,
`docs/research/2026-12-20-presentation-website.md` and the new
`docs/research/assets/2026-12-20-presentation-website/` assets; GitHub Pages settings and the
GitHub About homepage; regenerated `STATUS.md` on archive. No runtime dependency or publish
change; the site toolchain stays isolated under `site/` and out of the npm tarball. Verification,
rollback and undo paths are recorded in `design.md`.
