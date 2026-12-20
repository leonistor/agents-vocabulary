# Tasks

- [x] 1.1 Generate the screenshot — layer: docs. Run `vocab view --layout bars --config examples/servers/vocabulary.json --out <tmp>/servers-bars.html`, render it with headless Chrome at 1180×720 into `docs/images/vocab-view-servers-bars.png`, and add the path to `EXPECTED_FILES` in `scripts/release.ts`; verify: the image loads, shows 5 terms, 24 mentions, the legend and the data table, and `npm pack --dry-run --json` lists it.
- [x] 1.2 README example — layer: docs. Add the checkout command, the image and the what-to-look-at note to README's "Viewing the vocabulary" section; verify: the command renders the same page and the note's counts match `view --json`.
- [x] 1.3 Example READMEs — layer: docs. Add the `view --layout bars` command and the open-the-page sentence to all six `examples/*/README.md` Run it blocks; verify: each command runs from the repository root and writes `<name>-view.html`.
- [x] 1.4 Example test — layer: test. Extend `test/examples.test.ts` with the bars view assertion per example; verify: `bun test test/examples.test.ts`.
- [x] 1.5 Verification — layer: repo. Run `bun test`, `bun run typecheck` and `npm pack --dry-run --json`; verify: all exit 0 and the screenshot path matches the allowlist.
