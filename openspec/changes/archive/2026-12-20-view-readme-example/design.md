# Design

- **Example choice: `examples/servers` with `--layout bars`.** It is the richest in-repo sample
  (5 terms, 24 mentions, 9 canonical and 15 kept, 0 drift) and `target` shows a long kept segment
  beside canonical, which a screenshot can explain. Every example corpus is one small spec file,
  so a treemap or pack would draw a single `(root)` group; bars gives each term a readable split.
- **One shipped image.** Write the page with `vocab view --layout bars --config
  examples/servers/vocabulary.json --out …`, render it in headless Chrome at 1180×720 px
  (`--force-device-scale-factor=1 --hide-scrollbars`), and save it as
  `docs/images/vocab-view-servers-bars.png`. It lives under `docs/` (not
  `docs/research/assets/`), so `package.json` `files` includes it and `EXPECTED_FILES` lists the
  exact path.
- **README placement.** In "Viewing the vocabulary" after the command list and layout bullets, add
  the repo-checkout command, the image with descriptive alt text and the short reading note
  naming the totals and `target`'s kept segment. The existing four user commands and the skill
  pointer stay.
- **Example READMEs.** One line per example inside the existing "Run it" block:
  `bun run src/cli.ts view --layout bars --config examples/<name>/vocabulary.json --out
  <name>-view.html`, followed by one sentence that the output is a self-contained page to open.
  The generated file is not committed.
- **Tests.** Extend the per-example loop in `test/examples.test.ts` with a `view --layout bars`
  run asserting exit 0, `<svg`, a visible `<table>`, and no `<script`.
- **Changelog.** Docs-only edit: stays out of `CHANGELOG.md` under the project's rule.
