# Tasks

- [x] 1.1 Hero image — layer: docs. Render the four layouts from `/Users/leo/work/servers/vocabulary.json`, assemble the 2×2 contact sheet and save it as `docs/images/vocab-view-layouts.png` (1200×632); verify: the image shows all four chart cards with readable titles and no page header, legend or table.
- [x] 1.2 README placement — layer: docs. Insert the image and italic caption directly after the intro paragraph and before `## Why it helps`; verify: the anchor `#viewing-the-vocabulary` exists and the caption counts match `view --json`.
- [x] 1.3 Allowlist and test — layer: repo/test. Add `docs/images/vocab-view-layouts.png` to `EXPECTED_FILES` in `scripts/release.ts` and extend the screenshot assertion in `test/release.test.ts`; verify: `npm pack --dry-run --json` lists 30 files including the hero image and `bun test test/release.test.ts`.
- [x] 1.4 Verification — layer: repo. Run `bun test`, `bun run typecheck`, `bun run changelog --check`, `bun run status --check` and `openspec validate --all --strict`; verify: all exit 0.
