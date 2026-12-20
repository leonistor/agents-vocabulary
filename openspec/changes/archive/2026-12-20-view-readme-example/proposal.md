# Proposal

## Why

`vocab view` is documented in README by flags and reading rules only, with no example or picture,
and none of the `examples/*/README.md` "Run it" blocks mentions it. Leo picked the light-touch
example (Inbox 2026-12-20): one real screenshot from an existing example in README plus a
`vocab view --layout bars` line in every example README.

## What Changes

- Add `docs/images/vocab-view-servers-bars.png`: a screenshot of `vocab view --layout bars
  --config examples/servers/vocabulary.json --out …` (1180 px wide, the full self-contained page:
  1 corpus file, 5 terms, 24 mentions), shipped inside `docs/` and in the tarball allowlist.
- Add the command, the image and a short "what to look at" note to README's "Viewing the
  vocabulary" section: `examples/servers` has 9 canonical and 15 kept retired mentions with 0
  drift, and `target`'s bar is mostly retired senses kept by allow entries.
- Add a `bun run src/cli.ts view --layout bars --config examples/<name>/vocabulary.json --out
  <name>-view.html` line to every `examples/*/README.md` "Run it" block, noting that the file is a
  self-contained page to open in a browser.
- Extend `test/examples.test.ts` so each example's bars view exits 0 and emits self-contained
  HTML without scripts.
- Docs-only: no changelog entry, per the project's rule that pure documentation edits stay out of
  `CHANGELOG.md`.

## Capabilities

No spec delta (`skip_specs: true`): the `vocabulary-view` contract and CLI do not change; this
only documents an existing command and tests the examples. Out of scope: committed per-example
HTML pages, a richer multi-directory demo corpus, new layouts or flags, moving the research
screenshots, and changes to the example vocabularies or their tables.

## Impact

`README.md`, `examples/*/README.md`, `test/examples.test.ts`, `docs/images/vocab-view-servers-bars.png`,
`scripts/release.ts`, `test/release.test.ts`, this change and regenerated `STATUS.md`. No CLI,
config, dependency or spec change.
