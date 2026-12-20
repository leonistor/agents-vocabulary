# Presentation website — content, structure, layout

Date: 2026-12-20. Status: **agreed 2026-12-20** — generator Astro + Starlight, default project-page
URL, landing + docs handbook, homepage swap, logo **A · Treemap mark**. Applied by the
[`presentation-website` change](../../openspec/changes/archive/2026-12-20-presentation-website/proposal.md).

## Short version

- **Yes, same repo — top-level `site/`, not a separate repository and not inside `docs/`.**
  Deployed to **GitHub Pages** from a GitHub Actions workflow. GitHub Pages is enough for hosting;
  a documentation generator is worth it for the docs half.
- **Generator chosen: Astro + Starlight** (`astro` 7.5.2, `@astrojs/starlight` 0.43.3, both
  exact-pinned in `site/`'s own `package.json` + lockfile). Home is the `splash` template with a
  custom landing page; the rest is a docs handbook built from the existing Markdown; full-text
  search (Pagefind) is built in; output is static HTML. Deploy with `withastro/action@v6`.
- **Structure:** one presentation landing page (`/`) plus a curated docs section (`/docs/...`) —
  start, method, agents, view, examples, changelog. The site does not mirror research notes,
  maintainer docs or roadmap state.
- **Look:** extend the `vocab view` page's own tokens (slate canvas, Okabe–Ito term palette, drift
  red, system sans, max-width 1180px) into a quiet, typographic product page; real CLI output and
  real `vocab view` pages are the visuals, not mockups.
- **Logo and favicon:** three options built from the GitHub social preview are in
  [§ Logo and favicon](#logo-and-favicon); recommendation is **A · Treemap mark**.
- **Grimoire check:** searched the 1,839-bookmark library via the Grimoire MCP (read-only). No
  documentation-generator shortlist is saved there — only Fumadocs, Pagefind, Astro templates and
  a few product docs (detail below). The comparison below is fresh research (GitHub, npm, PyPI,
  crate registries, project docs), not from bookmarks.

## What the site is for

- **Audience:** developers and tech leads already using AI coding agents, maintainers who care
  about consistent naming across specs, code, payload keys, UI labels and agent instructions, and
  writers looking for a deterministic terminology gate.
- **Job:** show the problem in one screen, prove the tool on real repositories, and give the
  docs a readable, searchable home that is easier to navigate than a 366-line README.
- **Voice:** the project's own — terse, measured, concrete numbers, no hype. "One word per
  concept, kept true."
- **Non-goals:** no blog, no versioned docs (the CLI is 0.x with one current version), no
  analytics or cookies, no server, no replacement for `README.md` or npm. API-doc generators
  (TypeDoc, Sphinx autodoc) are not relevant: `vocab` is a CLI whose reference is the commands
  table and config schema.

## Should it live in this repo? Yes — `site/`

**Reasons for same repo:**

- The site's substance is the repo's own docs (`docs/method.md`, `docs/agents.md`, `docs/demo.md`,
  `README.md`, `CHANGELOG.md`, `examples/`, `docs/images/`). A change to a command, flag or
  example updates docs and site in one PR; a second repo would drift immediately.
- GitHub Pages deploys from this repository with no sync. CI can build the site on every PR and
  run the existing gates alongside it.
- `package.json`'s `files` allowlist (`bin`, `dist`, `docs`, `skills`, …) already excludes a new
  top-level `site/`, so the npm tarball is unaffected. `test/package.test.ts` pins the homepage
  and tarball expectations, so any homepage change is caught.
- One issue tracker, one license, one contributor flow.

**Why `site/`, not elsewhere:**

- Not `docs/`: `docs/` is shipped in the npm package and holds research records, maintainer notes
  (`release.md`) and the nested `docs/AGENTS.md`. Keeping site sources under `site/` leaves that
  directory meaning "docs that ship with the package".
- Not a separate repo: no content sync, no second CI, no split discovery.
- Not in root `package.json`: the root stays at one runtime dependency and Bun-independent lint;
  the site gets its own `site/package.json` (private) and `site/bun.lock`. Build from the root
  with `bun --cwd site run build` or `cd site && bun run build`.

**Repo changes it implies (small):**

| Change | Detail |
| --- | --- |
| `site/` | Astro/Starlight app, own `package.json` + lockfile, `src/`, `public/`, sync script, generated demo pages |
| `.github/workflows/site.yml` | Build on PR/push; deploy to Pages on `main` (and `workflow_dispatch`) |
| `.gitignore` | Add `site/dist/`, `site/.astro/` (bare `dist/` must NOT be ignored — root `dist/` is the committed npm build) |
| `package.json` homepage + `test/package.test.ts` | Point `homepage` at the site URL; update the pinned expectation. GitHub About homepage changes from npm to the site (reverses one line of the `github-marketing` decision, where npm was the next click) |
| `README.md` | Link the site near the top (badges/site line); the README stays the GitHub entry |

**URL:** default project page `https://leonistor.github.io/agents-vocabulary/` with
`site: 'https://leonistor.github.io'` and `base: '/agents-vocabulary/'`. A custom domain later is
one `CNAME` file + DNS record + Pages setting; not needed to start.

## GitHub Pages is enough

- Static hosting, HTTPS, custom domains, GitHub Actions deploys — all free for a public repo.
- Limits are irrelevant at this size: ≤ 1 GB published site, 100 GB/month soft bandwidth,
  10-minute deployment timeout; the 10-builds/hour soft limit does not apply to custom Actions
  workflows.
- The repo has no Pages site today (`gh api repos/leonistor/agents-vocabulary/pages` → 404;
  `has_pages: false`). Enabling means: Settings → Pages → Source **GitHub Actions**, plus a
  workflow with `permissions: pages: write`, `id-token: write`, `contents: read`.
- Official Astro path: `withastro/action@v6` (latest v6.1.4, 2026-10-23) with `path: site`
  builds and uploads the artifact; `actions/deploy-pages@v5` (v5.0.1, 2026-09-01) deploys.
  Keep the workflow deploy job on `main` only; PRs run the build job without deploying.
- Trade-off: no server-side redirects/headers/search — all fine for a static site (Pagefind search
  is built at build time, no service needed).

## Documentation generator: candidates compared

Researched 2026-12-20 from GitHub, npm, PyPI, crates.io and project docs. Stars, versions and
downloads are as observed that day.

| Option | Stack / footprint | Landing page | Docs + search | Maintenance | Pages fit | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| **Astro + Starlight** | Astro 7.5.2 + Starlight 0.43.3; static HTML, minimal JS; Node ≥ 22.23.4 at build; MIT | `template: splash` + `hero` frontmatter on `index.mdx`, custom Astro/MDX sections + components below | Markdown/MDX, sidebar, i18n, **Pagefind search built in** (zero config) | ★ 9.8k; Starlight 0.43.3 released 2026-12-11; both repos pushed 2026-12-20; ~12.4M npm dl/mo for Starlight | Official `withastro/action@v6`; Pages guide | **Recommended** — one project for a designed landing + docs, static output, least custom machinery |
| **VitePress** | Vue 3 + Vite; SPA-hydrated HTML; MIT | `layout: home` hero + features out of the box; custom theme for more | Markdown, local search, sidebar; Vue components in Markdown | ★ 18.6k; stable 1.6.4; 2.0.0-alpha.21 (2026-10-25); ~8.4M dl/mo | Documented GitHub Pages workflow | **Second pick** — least work for a standard home layout, more JS at runtime, landing more constrained without custom theme |
| **Docusaurus** | React/MDX; heavier JS + node_modules; Node ≥ 20; MIT | Custom React landing page (not frontmatter) | Strong docs: versioning, i18n, Algolia/local search | ★ 67k; v3.10.2 (2026-07-10); ~9.0M dl/mo | First-class Pages docs/action | Capable but overkill: versioned docs not needed, React weight for a few sections |
| **MkDocs Material** | Python: MkDocs 1.6.1 + Material 9.8.3; MIT | Templates/custom HTML; more constrained | Excellent docs, navigation and built-in offline search | ★ 27.7k; 9.8.3 (2026-12-17); active | Well documented (`gh-deploy` or Actions) | Great docs engine, but adds a Python toolchain to a Bun/TS repo and landing pages are second-class; some features are Insiders (paid) |
| **mdBook** | Rust single binary; MPL-2.0 | Only a book cover page | Book-style docs, search, minimal theme | ★ 22.4k; 0.5.4 (2026-07-06); active | Static output, trivial | Too book-shaped for a presentation site |
| **Fumadocs** | Next.js 16 / React; MIT | Fully flexible React | MDX docs framework, search adapters | ★ 13.9k; fumadocs-core 17.0.3 (2026-12-20); very active | Static export possible but more moving parts | Only if a Next.js app is wanted; not for this repo |
| **Nextra** | Next.js / React; MIT | Flexible | MDX docs theme | ★ 14.0k; latest 4.6.1 (Dec 2025); last push 2026-07-31 | Static export | Skip — release cadence lags |
| **Mintlify** | Hosted docs service + CLI; SaaS tiers | Hosted themes | Hosted search/preview | Active commercial | Not static Pages | Skip — vendor/hosting, conflicts with "static and ours" |
| **Plain HTML/CSS + Bun build script** | Zero new runtime deps, hand-written pages, small gen script | Full control | No built-in search/sidebar; Pagefind binary if wanted; docs require syncing by script or hand | Depends on us | Simple Pages deploy | Viable for a one-page presentation only; for docs it re-implements a generator or duplicates content |

**Why Starlight:** the site is half presentation page, half docs handbook. Starlight gives a real
docs structure (sidebar, anchors, Pagefind search, accessible theme, dark mode) out of the box
*and* lets the home be a splash landing page whose body is MDX with custom components; VitePress
is the closest to that, with a more constrained home layout and a Vue-hydrated SPA. Build output
is static HTML; there is no app server and minimal JavaScript.
The cost is one dev-only toolchain under `site/` (Astro requires Node ≥ 22.23.4 in CI only — users
still need Node ≥ 20.18 for the CLI), a second lockfile, and Starlight still being 0.x (exact
pins + lockfile; expect to bump it with Astro releases). If a lighter, single-page presentation
is all that is wanted, plain HTML/CSS is defensible; if Leo prefers Vue or wants the standard
home layout with less customisation, VitePress is the closest alternative.

*Caveat:* `starlight.astro.build` returned HTTP 500 on 2026-12-20 (docs were read from the
Starlight repo's Markdown sources on GitHub); links may work again later.

## Site content and structure

### Route map

| Route | Source of truth | Content |
| --- | --- | --- |
| `/` | site-authored MDX + components | Presentation landing page (below) |
| `/docs/` | site-authored MDX | Docs index: cards for Start, Method, Agents, View, Examples, Changelog |
| `/docs/getting-started/` | `README.md` Install + Requirements + `docs/agents.md` setup | Install (npm / repo), requirements, first table, first guard |
| `/docs/config/` | `README.md` § Config | `vocabulary.json` schema: corpus, exclude, root, terms, allow; matching rules; validation |
| `/docs/commands/` | `README.md` § Commands + `vocab help` | Table of the 7 commands + flags, layouts, exit codes, `spread` vs `view` scopes |
| `/docs/view/` | `README.md` § Viewing the vocabulary + `skills/vocab-view` + generated pages | Layouts, kept vs drift, corpus scope, `--json`; embedded `examples/servers` views and screenshot |
| `/docs/method/` | `docs/method.md` (synced copy) | The 8-step method, why one word per concept, traps, project knobs |
| `/docs/agents/` | `docs/agents.md` (synced copy) | Per-agent notes (Claude Code, Codex, OpenCode), guard snippets, skills, no-MCP rationale |
| `/docs/examples/` | `examples/*/README.md` (synced summaries) | Six glossaries: twenty, yazi, fastapi, traefik, servers, demo — canonical → retired words + config/table |
| `/docs/demo/` | `docs/demo.md` (synced copy) | Nine-repository run table: before → after spread, compare links, what the runs showed |
| `/docs/changelog/` | `CHANGELOG.md` (synced copy) | Release history |
| 404 | Starlight | Default |

Left off the site: `docs/research/**` (dated working records, local paths, internal options),
`docs/release.md` (maintainer publishing runbook), `ROADMAP.md` / `STATUS.md` (process state),
`eval/` and skills internals. Link to GitHub for the archive instead.

**Keeping sources single:** `docs/method.md`, `docs/agents.md`, `docs/demo.md`, `CHANGELOG.md` and
the examples stay canonical in the repo; a dependency-free Bun script (`site/scripts/sync-docs.ts`)
runs as `prebuild`/`predev`, copies them into `site/src/content/docs/`, adds frontmatter, rewrites
relative links/images to site paths or GitHub URLs, and generates the four `vocab view` pages
from `examples/servers` via `bun run src/cli.ts view … --out`. Nothing generated is committed;
CI always rebuilds it, so the site cannot drift from the CLI or the docs. The landing-page copy
and `/docs/commands/` are site-authored; a small check can compare the commands table against
`vocab help` if desired later.

### Landing page (`/`) — section by section

1. **Header** (sticky, 56px): wordmark `agents-vocabulary`; nav: Method · Examples · Docs ·
   GitHub · npm; primary CTA **Install**. On mobile: wordmark + menu.
2. **Hero** (`template: splash` + `hero` frontmatter, body starts below):
   - Eyebrow: `Vocabulary linter for AI coding agents`
   - H1: **One word per concept, kept true.**
   - Sub: *Declare your canonical terms and the words they retire in one config. `vocab check`
     fails on drift, `vocab table` generates the `AGENTS.md` table, `vocab spread` measures the
     sweep, and `vocab view` draws the map.*
   - Install command with copy button: `npm install -g agents-vocabulary`; small badges (npm
     version, CI, MIT).
   - Actions: **Read the method →** (primary) · **View on GitHub** (minimal).
   - Hero visual: the four `vocab view` layouts on `examples/servers` — 2×2 image initially
     (existing `docs/images/vocab-view-layouts.png`), or four tabs embedding the generated
     self-contained view pages. Caption with real numbers: *5 terms · 24 mentions · 9 canonical ·
     15 kept · 0 drift · offline, deterministic*.
3. **The problem**: "A concept crosses a spec, a payload key, a UI label and an agent
   instruction. Left alone, each surface picks its own word." Three-column strip: spec `deal` ·
   payload `account` · agent `deal` → canonical **opportunity** / **company**; one line: "One
   config decides; `vocab check` enforces."
4. **How it works** — four numbered rows, each with a real artifact (alternating text / panel):
   1. **Write the standard** — `vocabulary.json` snippet (`canonical`, `means`, `retires`,
      `notes`, one reasoned `allow`).
   2. **Generate the table** — `vocab table --write AGENTS.md` → the `canonical | means |
      retires | notes` markdown table.
   3. **Gate it** — terminal block: `$ vocab check` → `docs/guide.md:12: deal`, exit 1; plus
      `vocab table --check AGENTS.md` and the test/CI one-liner.
   4. **Measure and see** — `vocab spread` before/after (e.g. `deal 11 → 0`) and
      `vocab view --layout bars` link.
5. **See it on real vocabularies** — live `vocab view` embed (iframe, lazy) for
   `examples/servers` with layout tabs (treemap / pack / bars / heatmap); link to open the page
   full-screen. Reinforces "read-only, offline, no scripts in the view page".
6. **Proven on nine public repositories** — compact table from `docs/demo.md`: repo, cluster,
   spread before → after, compare link (Twenty, Yazi, ripgrep, FastAPI, Excalidraw, Traefik,
   servers-fleet, grimoire, remindit-app-pwa); link to the full demo record. Note that after
   counts are allow-listed senses, not leftovers.
7. **Real glossaries** — six cards (Twenty, Yazi, FastAPI, Traefik, servers fleet, demo): bold
   canonical word(s), retired words, one-line reason, link to the example page.
8. **Why it is different** — six feature cards:
   - **One home per term** — config is the standard; the table every agent loads is generated.
   - **Fails in both directions** — retired word in corpus, stale allow, blank reason, empty
     corpus all fail.
   - **Decisions are visible** — exact phrase + required reason; no file exemptions, no
     hand-written regex; longest phrase wins.
   - **Measured, not guessed** — `spread` counts before/after with derived plurals.
   - **Read-only picture** — four layouts, kept vs drift, corpus-scoped; `kept` is not `drift`.
   - **Small and quiet** — `check`/`table`/`spread`/`view` offline and deterministic; one runtime
     dependency (`d3-hierarchy`, zero transitive deps); no MCP server.
9. **Start in three commands** — install, `vocab check`, `vocab table --check AGENTS.md`;
   links to Getting started, Config, Agents guard; Node ≥ 20.18 note.
10. **Footer** — Docs · Method · Examples · Changelog · GitHub · npm · MIT · npm package name.

**Wireframe (desktop):**

```text
┌─────────────────────────────────────────────────────────────────────┐
│ agents-vocabulary    Method  Examples  Docs  GitHub  npm   [Install] │  sticky
├─────────────────────────────────────────────────────────────────────┤
│  Vocabulary linter for AI coding agents                             │
│  One word per concept, kept true.                                   │
│  Declare canonical terms and the words they retire in one config…   │
│  ┌───────────────────────────────────┐  [Read the method →]         │
│  │ $ npm install -g agents-vocabulary │  View on GitHub            │
│  └───────────────────────────────────┘                             │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │        vocab view — 4 layouts (image or 4 embedded tabs)      │  │
│  └───────────────────────────────────────────────────────────────┘  │
│  5 terms · 24 mentions · 9 canonical · 15 kept · 0 drift            │
├─────────────────────────────────────────────────────────────────────┤
│  The drift: spec `deal`  ·  payload `account`  ·  agent `deal`       │
│                     →  opportunity · company                        │
├─────────────────────────────────────────────────────────────────────┤
│  01 Write the standard   │  vocabulary.json snippet                  │
│  02 Generate the table   │  AGENTS.md table snippet                  │
│  03 Gate it              │  terminal: vocab check (exit 1)           │
│  04 Measure and see      │  vocab spread numbers · vocab view link   │
├─────────────────────────────────────────────────────────────────────┤
│  See it — live vocab view embed + layout tabs         [Open ↗]      │
├─────────────────────────────────────────────────────────────────────┤
│  Proven on nine public repositories    [table, 9 rows] [Record →]   │
├─────────────────────────────────────────────────────────────────────┤
│  Real glossaries    [6 cards: word → retired words]                 │
├─────────────────────────────────────────────────────────────────────┤
│  Why it is different   [2 × 3 feature cards]                        │
├─────────────────────────────────────────────────────────────────────┤
│  Start in three commands   [install · check · table --check]        │
├─────────────────────────────────────────────────────────────────────┤
│  Docs · Method · Examples · Changelog · GitHub · npm · MIT           │
└─────────────────────────────────────────────────────────────────────┘
```

Mobile: single column; hero visual drops below the actions; code blocks scroll horizontally;
feature cards stack; the demo table becomes stacked rows or a horizontally scrollable table.

### Visual language and layout rules

- **Extend the `vocab view` page's tokens** (from `src/view/render.ts`): canvas `#f8fafc`, card
  `#ffffff`, border `#e2e8f0`, ink `#0f172a`, secondary `#334155`, muted `#475569` / `#64748b`,
  drift `#b91c1c`, canonical `#334155`, kept `#94a3b8`; the 16-colour term palette starting
  `#0072B2`, `#D55E00`, `#009E73`, `#CC79A7`, `#E69F00`, `#56B4E9` (Okabe–Ito based). The tool's
  own picture and the site share one palette. Drift red is reserved for failures.
- **Type:** system UI sans (same stack as `vocab view` — no web-font request), monospace for
  code. H1 clamp ~2.5–4rem, generous line-height, tight heading scale. No new font dependency.
- **Width:** content max ~1180px (matches `vocab view`), prose measure ~68ch in docs. Full-bleed
  section backgrounds alternate white / `#f8fafc`.
- **Motion:** none beyond hover/focus and copy-button feedback; respect `prefers-reduced-motion`.
  No scroll-jacking, no carousels.
- **Real artifacts:** every visual is the CLI's real output or a generated `vocab view` page;
  terminal blocks show the command, output and exit code. No stock illustrations, no invented
  numbers.
- **Dark mode:** Starlight ships it; define dark tokens for the palette and check contrast. Kept
  vs drift must never rely on colour alone (text labels/legend as in `vocab view`).
- **Accessibility:** semantic headings in order, alt text on figures and generated view images,
  keyboard-operable tabs, visible focus rings, ≥ 4.5:1 body contrast.
- **Fresh visual design pass:** Starlight's default docs look is recognisable; the landing should
  get a bespoke design pass (layout polish) before launch, not just default-ish splash with the
  palette swapped.

## Logo and favicon

The GitHub social preview
(`docs/research/assets/2026-12-20-github-marketing/social-preview.png`) is the starting point:
navy `#0f172a` card, `agents-vocabulary` in SF Pro Display Bold, and the five-tile treemap of
`examples/servers` in the `vocab view` palette (`#0072B2`, `#D55E00`, `#E69F00`, `#009E73`,
`#CC79A7`). Three routes derive a square mark, horizontal lockup and favicon from it. Each sheet
shows the lockup on the light `#f8fafc` canvas, on the dark `#0f172a` card, the favicon at 16, 32,
48 and 180px (apple-touch), and 16px enlarged 4×.

### A · Treemap mark — recommended

![A · Treemap mark — light and dark lockup, favicon sizes](assets/2026-12-20-presentation-website/logo-a-treemap.png)

The social card's treemap redrawn as a square tile: navy plate (22% corner radius), the same five
tiles in the same columns, rows and palette, no labels. Reads as a colour mosaic at 16px and is
clear from 32px; the only option that is already the project's visual language and literally the
product's own output (`vocab view` of `examples/servers`). One picture runs through social preview,
site hero, favicon and README.

### B · Strike → kept

![B · Strike → kept — light and dark lockup, favicon sizes](assets/2026-12-20-presentation-website/logo-b-kept.png)

Two muted retired-word bars struck in drift red `#b91c1c` above one solid canonical blue bar.
Says what the tool does without words; quiet at large size, but the red slashes blur together at
16px and it reads a little like a menu icon at a glance.

### C · V tile

![C · V tile — light and dark lockup, favicon sizes](assets/2026-12-20-presentation-website/logo-c-v-tile.png)

A single blue `#0072B2` tile with a white V drawn in rounded strokes. Simplest and crispest at
16px, but generic — a letter tile; the wordmark would carry the identity.

### Recommendation, deliverables and rules

**Chosen 2026-12-20 (Inbox thread `msg_01MAAGM6Y3KJFRPGBEADPPSBBG`): A · Treemap mark.** It is
the direct continuation of the social card Leo called a good start, ties the mark to the product's
own output, and keeps the palette identical across preview, site and view pages. B was the
alternative if a problem → fix metaphor was wanted; C only if the mark should recede behind the
wordmark.

If A is picked, the mark yields:

- `favicon.svg` — 512 viewBox mark (plate + five tiles, vector)
- `favicon-16.png`, `favicon-32.png`, `favicon-48.png` — raster fallbacks
- `apple-touch-icon.png` — 180px plate + tiles
- site header mark at 28–32px beside the HTML wordmark (`agents-vocabulary`, SF Pro Display Bold,
  system fallback; ink `#0f172a` on light, white on dark); tagline `One word per concept, kept
  true.` stays optional and drops on narrow screens
- social preview — keep the existing 1280×640 card, it already matches; no re-upload

Rules: clear space = one tile gap (≈ 10/388 of the mark width); no recolouring, stretching,
rotation or removing the plate on light backgrounds; minimum mark 16px in a favicon, 24px beside
the wordmark; on the dark `#0f172a` surface the navy plate blends and the tiles read on their own.

Sources: `docs/research/assets/2026-12-20-presentation-website/` —
`logo-{a-treemap,b-kept,c-v-tile}.png` (1200×800 sheets) and
`mark-{a-treemap,b-kept,c-v-tile}.svg` (512×512 vectors).

## Recommended plan (after the logo pick)

| Step | Change | Verify |
| --- | --- | --- |
| 1 | OpenSpec change (proposal, design, specs if any, tasks) for `presentation-website`; no CHANGELOG entry expected (docs/site-only) | `openspec validate presentation-website --strict` |
| 2 | Scaffold `site/` (Astro + Starlight exact pins, `site: 'https://leonistor.github.io'`, `base: '/agents-vocabulary/'`, splash home, docs sidebar); chosen logo/favicon assets; `.gitignore` additions; `site/scripts/sync-docs.ts` | `cd site && bun install --frozen-lockfile && bun run build`; inspect `site/dist/` |
| 3 | Landing page v1: hero, problem, four steps, features, quick start; generated `vocab view` pages via prebuild | `bun run build`; local preview; check every command/output against the CLI |
| 4 | Docs pages: synced method/agents/demo/changelog, site-authored getting started/config/commands/view/examples | Build; click-through; no broken internal links |
| 5 | Pages workflow `site.yml` (build PR/push, deploy `main`), enable Pages (source: GitHub Actions); Pages URL returns 200 | `gh run list --workflow site.yml`; `curl -sI https://leonistor.github.io/agents-vocabulary/` |
| 6 | Point `package.json` homepage + `test/package.test.ts` at the site; README link; GitHub About homepage → site | `bun test`, `bun run typecheck`; `npm pack --dry-run` shows no `site/` files |
| 7 | Visual design polish (landing layout, dark mode, mobile), then archive | Review the rendered site; root gates again |

**Verification commands** (root): `bun test`, `bun run typecheck`, `bun run changelog --check`,
`bun run status --check`; site: `cd site && bun install --frozen-lockfile && bun run build`.
Before the next npm publish: `bun run release:check` to confirm the tarball still contains no
`site/` files.

**Undo:** delete `site/`, `.github/workflows/site.yml`, revert the homepage/README edits
(`git revert`), and unpublish Pages (`gh api -X DELETE repos/leonistor/agents-vocabulary/pages`
or Settings → Pages → Unpublish site). No npm artifact changes, no data.

## Grimoire check (2026-12-20)

Read-only query through the Grimoire MCP endpoint (`search_bookmarks` keyword + hybrid, `list_categories`,
`list_bookmarks`): the library has 1,839 bookmarks.

- **Documentation category (11 bookmarks):** all are product docs, not generators — webclaw
  self-hosting, Temps roadmap, ZaneOps, ChainForge, Komodo, Flue, Agentic AI Knowledge Base,
  d3-brush, Reagraph, visx, React Flow docs.
- **Web dev → Astro (39 bookmarks):** themes, components, tutorials — microstudio,
  astro-starter-template, astroplate, astrobook, Bearnie, astro-reveal, a moonrepo Astro example.
- **Generator-adjacent hits:** `fumadocs.vercel.app`, `pagefind.app/docs/node-api`, a Pagefind +
  SvelteKit article, `sitelo.dev`, "Starlight Search" at embed-anything.com (a search widget, not
  Starlight).
- **No bookmarks** for Starlight, VitePress, Docusaurus, MkDocs Material, mdBook, Docsify, HonKit,
  Vale or Diátaxis. So Grimoire offered no shortlist for this research; the comparison above was
  done fresh.

## Sources

- Repo state: `gh api repos/leonistor/agents-vocabulary` (`has_pages: false`, homepage = npm),
  `package.json`, `test/package.test.ts`, `src/view/render.ts`, `docs/*.md`, `README.md`.
- Astro Starlight: [repo](https://github.com/withastro/starlight) (★ 9,770, MIT,
  `@astrojs/starlight@0.43.3` 2026-12-11), docs read from the repo's `docs/src/content/docs/`
  (`guides/pages.mdx`, `guides/overriding-components.mdx`, `guides/site-search.mdx`,
  `reference/frontmatter.md`), and [starlight.astro.build/guides/deploy/github](https://starlight.astro.build/guides/deploy/github/)
  (site returned HTTP 500 on 2026-12-20).
- Astro: [Deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/),
  [withastro/action](https://github.com/withastro/action) (v6.1.4, 2026-10-23); npm registry
  (`astro@7.5.2`, Node ≥ 22.23.4).
- VitePress: [repo](https://github.com/vuejs/vitepress) (★ 18.6k, MIT; 1.6.4 stable,
  2.0.0-alpha.21 2026-10-25), [Deploy guide](https://vitepress.dev/guide/deploy#github-pages),
  npm registry.
- Docusaurus: [repo](https://github.com/facebook/docusaurus) (★ 67k, MIT; v3.10.2 2026-07-10),
  [deployment docs](https://docusaurus.io/docs/deployment#deploying-to-github-pages).
- MkDocs Material: [repo](https://github.com/squidfunk/mkdocs-material) (★ 27.7k, MIT; 9.8.3
  2026-12-17), [publishing](https://squidfunk.github.io/mkdocs-material/publishing-your-site/);
  PyPI (`mkdocs 1.6.1`, `mkdocs-material 9.8.3`).
- mdBook: [repo](https://github.com/rust-lang/mdBook) (★ 22.4k, MPL-2.0; 0.5.4 2026-07-06).
- Fumadocs: [repo](https://github.com/fuma-nama/fumadocs) (★ 13.9k, MIT; fumadocs-core 17.0.3
  2026-12-20); Nextra: [repo](https://github.com/shuding/nextra) (★ 14.0k, MIT; 4.6.1, last
  push 2026-07-31).
- Pagefind: [repo](https://github.com/Pagefind/pagefind) (★ 5.6k, MIT; 1.6.0 2026-11-01).
- GitHub Pages: [limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits),
  [what it is](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages);
  `actions/deploy-pages` v5.0.1 (2026-09-01), `actions/configure-pages` v6.0.0 (2026-03-25).
- npm monthly downloads (last month, 2026-12-20): astro 56.4M, starlight 12.4M, vitepress 8.4M,
  docusaurus 9.0M, fumadocs 15.6M, nextra 1.8M, pagefind 19.9M — package installs, a rough
  popularity signal only.
- Grimoire MCP (`https://bookmarks.parsedw.ink/mcp`, read-only `search_bookmarks` /
  `list_bookmarks` / `list_categories`), 2026-12-20.

## Decisions (resolved in review, 2026-12-20)

1. **Generator:** Astro + Starlight, with the site toolchain under `site/` (own lockfile, exact
   pins) — yes.
2. **URL:** default project page `https://leonistor.github.io/agents-vocabulary/` — yes.
3. **Scope:** landing + docs handbook — yes.
4. **Homepage swap:** move the GitHub About homepage / `package.json` homepage from npm/README
   to the site when it ships — yes.
5. **Logo/favicon:** A · Treemap mark, from [§ Logo and favicon](#logo-and-favicon) — chosen in
   the Inbox on 2026-12-20.
