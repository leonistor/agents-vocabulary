# Proposal: add `examples/blood/` and a "Latest examples" section

**Approved in Plannotator review (2026-12-23) and implemented** as `examples/blood/`, `## Latest examples` in `README.md`, and `LatestExamples.astro` on the homepage (Blood, Yazi, Traefik). The original proposal follows.

## 1. Is Blood in the list of examples?

**No.** `examples/` holds six directories (`twenty`, `yazi`, `fastapi`, `traefik`, `servers`, `demo`), and that same six appears in:

- `README.md` §Real glossaries ("five vocabularies adapted from public projects plus a tiny runnable fixture"),
- `docs/demo.md` §Examples and next steps,
- `site/src/data/examples.json` → `site/src/components/landing/GlossaryCards.astro` ("Five vocabularies … All six examples").

Blood currently lives only in `docs/research/2026-12-23-blood-*.md`, the fork branch `leonistor/blood@vocab-pilot` (`01327ac`), and the site page `/docs/blood-lexicon/`.

**Adding it** means creating `examples/blood/` (config + generated `AGENTS.md` table + small sample corpus + README, per [the earlier proposal](2026-12-23-blood-example-proposal.md)) and bumping the counts in those three lists to six vocabularies plus the fixture / seven examples. The example CI loop stays in `ROADMAP.md` §Wishlist.

## 2. "Latest examples" — three picks

Chosen to cover distinct lessons rather than repeat the hero image (which already features `servers`):

| Pick | Terms | Why |
|---|---|---|
| **Blood** (new) | *options* retires *opts*; *config* retires *cfg*; *context* retires *ctx* | Newest, and the most honest case: a prose-contract pilot beside a language's own Lexicon, lints and ratchets, with `vocab spread` sizing the real debt (10,647 / 30,201 / 18,093) and both gate-failure directions probed. |
| **Yazi** | *folder* retires *directory* | 12 reasoned allow entries keep OS phrases and Rust identifiers (`FileType::Directory`) — the clearest illustration of the prose-vs-code boundary. |
| **Traefik** | *install configuration* / *routing configuration* retire *static* / *dynamic configuration* | Two-term pair derived from the repo's own style guide, swept across 57 docs pages while code keeps its old names — shows partial retirement and code/docs separation. |

Runner-up: `servers` (richest multi-term allow list), but it already anchors the README hero image and `vocab view` showcase.

## 3. README section (draft)

Placement: after the hero image and install snippet, immediately before `## Why it helps`.

```md
## Latest examples

- **[Blood](examples/blood/)** — *options* retires *opts*, *config* retires *cfg*, *context* retires
  *ctx*: a prose-contract pilot beside Blood's own Lexicon and lints, with measured whole-tree
  spread and both gate-failure directions probed.
  [Comparison and oracle review →](docs/research/2026-12-23-blood-vocab-pilot.md)
- **[Yazi](examples/yazi/)** — *folder* retires *directory*, keeping 12 OS phrases and Rust
  identifiers through reasoned allow entries.
- **[Traefik](examples/traefik/)** — *install configuration* and *routing configuration* retire
  *static* and *dynamic configuration* across 57 docs pages while code keeps its names.

[All examples →](#real-glossaries)
```

## 4. Homepage section (draft)

Placement: new `site/src/components/landing/LatestExamples.astro`, rendered directly after `<LandingHero />` (first section below the fold, before `<Problem />`), reusing the same three picks from `site/src/data/examples.json` via a `latest` flag or an ordered `LATEST` list in `site/scripts/sync-docs.ts`.

- Heading: `Latest examples`; lede: "Three recent vocabularies, chosen for what they teach — from a language's own lexicon to identifier-aware allow entries."
- Three cards matching the README picks, each with canonical → retired terms, a one-line "what it shows", and a link to `/docs/examples/<slug>/`; Blood's card also links to `/docs/blood-lexicon/`.
- Update `GlossaryCards.astro` counts ("Five vocabularies … All six examples" → "Six vocabularies … All seven examples") and `sync-docs.ts` `EXAMPLES` / `EXAMPLE_TITLES` with `blood: "Blood"`.
- Validate with `cd site && bun run build` (sync + Astro build + link check).

## 5. Open questions

- Keep the Blood pick in "Latest examples" only once `examples/blood/` exists, or link it to `/docs/blood-lexicon/` now?
- Same 3 on both surfaces, or a different trio for the homepage?
