# Tasks

## 1. Dependency and project policy

- [x] 1.1 Add `d3-hierarchy@3.1.3` — layer: src/repo. Pin `"d3-hierarchy": "3.1.3"` in `package.json` `dependencies` and update `bun.lock`; verify: `node -e "import('d3-hierarchy').then(m => console.log(Object.keys(m).includes('treemap')))"` prints true and `bun run typecheck` passes.
- [x] 1.2 Update the dependency policy wording — layer: docs. Change the "zero runtime dependencies" claims and rules in `AGENTS.md`, `README.md` (lines 27 and 161) and `openspec/config.yaml` (context and the `design` rule) to name the single pinned `d3-hierarchy` dependency and require a justification for any further one; verify: `rg -n "zero runtime|no runtime|runtime dependenc"` leaves only archive records and accurate statements.
- [x] 1.3 Assert the dependency in tests — layer: test. Extend `test/package.test.ts` to require `dependencies` to be exactly `{ "d3-hierarchy": "3.1.3" }` and to reject a drifted or second runtime dependency; verify: `bun test test/package.test.ts`.

## 2. Shared matcher and derived model

- [x] 2.1 One matcher for check and view — layer: src/test. Refactor `src/patterns.ts` so retired and allow matching return ranges carrying term, phrase and `covered`, and make `checkVocabulary` consume it; verify: existing `test/patterns.test.ts` passes plus a new parity test asserting `sum(drift) === hits.length` and allow-covered matches are not hits.
- [x] 2.2 Build the derived model — layer: src/test. Add `src/view/model.ts` (`analyzeVocabulary`) over `readCorpus` corpus scope: scope totals (files, words, bytes, mentions), term canonical and retired counts split kept/drift, allow linking (multi-retired entries and unlinked entries), zero-mention terms, grouping by common-prefix-stripped first segment with `(root)` and top-16 `other` folding, and code-unit tie ordering; verify: unit tests cover plural/boundary counts, kept versus drift, unlinked allow, zero-mention term, grouping prefix/fold/order and no file writes.

## 3. Layouts and rendering

- [x] 3.1 Layout calculations — layer: src/test. Add `src/view/layout.ts` using `d3-hierarchy` `hierarchy`, `treemap` (squarify tiling and `paddingTop` term headers) and `pack` for the `term`, `group` and `retired` trees, plus bars and heatmap helpers; verify: tests check area proportionality, containment/no overlap, zero/single-leaf cases, NaN-free coordinates and byte-stable positions.
- [x] 3.2 Self-contained accessible page — layer: src/test. Add `src/view/render.ts` emitting inline CSS and SVG with `role="img"`/`<desc>`/`<title>`, luminance-picked text contrast, legend, visible data table, zero-mention/unlinked-allow notes, bars under hierarchical pages, and proper term headers for `--by retired`; verify: tests assert inline `<svg>` and `<table>`, no `<script>` or external `src`/`href`, labels/tooltips present, legend distinguishes canonical/kept/drift, and repeated renders are byte-identical.

## 4. CLI

- [x] 4.1 Register `vocab view` — layer: cli/test. Add the command, usage text and flag matrix to `src/cli.ts`: `--config`, `--layout treemap|pack|bars|heatmap` (default treemap), `--by term|group|retired` (default term; rejected for bars/heatmap), `--out` atomic write, `--json` model output; verify: `test/cli.test.ts` covers default output, each layout, `--by` rejection, invalid/unknown flags, stdout versus `--out`, `--json` shape, zero-mention exit 0 and missing-config exit 1.
- [x] 4.2 Verify compiled/offline behaviour — layer: test. Run the compiled `dist/src/cli.js view --json` under Node with no Bun API available on a fixture with canonical and retired mentions and assert it equals the TypeScript output and invents no network access; verify: `bun test` and a direct `node dist/src/cli.js view ...` run.

## 5. Docs, skill and record

- [x] 5.1 User docs — layer: docs. Add the `vocab view` command row and section to `README.md` (layouts, corpus scope versus `spread`, kept versus drift, `--out`/`--json`, dependency), the short "Show the map" note to `docs/method.md`, and the optional-skills list in `docs/agents.md`; verify: commands match `vocab help` and `vocab view --help`, links resolve, and the scope/kept/drift wording matches the specs.
- [x] 5.2 Optional `vocab-view` skill — layer: docs. Add `skills/vocab-view/SKILL.md` (optional, copy-only, frontmatter `name: vocab-view`, trigger description, command/layout guide, reading rules and never-a-gate boundary) and one pointer line in `skills/vocab-maintenance/SKILL.md`; verify: frontmatter is valid, commands match `vocab view --help`, `npm pack --dry-run --json` lists no `skills/` file, and the skill contains no gate claim.
- [x] 5.3 Changelog — layer: docs. Add an `Added` entry under `## [Unreleased]` in `CHANGELOG.md` naming `vocab view`, its layouts, the `d3-hierarchy` runtime dependency and the optional skill; verify: `bun run changelog --check`.

## 6. Packaging, verification and close

- [x] 6.1 Build and release allowlist — layer: repo/test. Run `bun run build` and commit `dist/` including `dist/src/view/*.js`; add the new dist files to `EXPECTED_FILES` in `scripts/release.ts` and cover them in `test/release.test.ts`; verify: `npm pack --dry-run --json` matches the allowlist, `test/release.test.ts` and `test/package.test.ts` pass, and no `skills/` file or research image asset is packed.
- [x] 6.2 Full repo checks — layer: repo. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run status --check` and `bun run changelog --check`; verify: all exit 0 with the new views and specs covered.
- [x] 6.3 Demo verification — layer: repo. Run `node dist/src/cli.js view --json` (and one HTML layout) on the nine `~/work/vocab-demo` repositories plus `~/work/servers` and `~/work/siterr`, recording counts, drift 0, HTML/SVG sizes and deterministic re-runs; verify: every repo renders, outputs match on a second run, and the demo repos' working trees are unchanged (view is read-only).
- [x] 6.4 Commit and release gate — layer: repo. Commit the implementation and run `bun run release:check` on the clean tree; verify: the gate passes including the built tarball install and node smoke test.

## Workflow follow-up

- Archive `vocabulary-view` after the implementation is committed and verified; update the date-prefix seal in `ROADMAP.md` if needed, remove the completed "Vocabulary view" roadmap bullet, regenerate `STATUS.md` with `bun run status`, and commit archive, roadmap and status together.
