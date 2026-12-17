# Tasks

## 1. Demo workspace

- [x] 1.1 Clone and branch the nine repos — layer: demo. Create `/Users/leo/work/vocab-demo/<repo>/`, clone the six external repos from upstream and the three public repos from `leonistor/`, add the `fork` remote (`github.com/leonistor/<repo>`) to the externals, and create the `vocab-demo` branch on each. Verify: every clone is on `vocab-demo`, its base SHA is recorded, and remotes match the list; Twenty's clone uses a blobless/sparse scope.
- [x] 1.2 Wave 1 loop check — layer: demo. Confirm `bun /Users/leo/work/vocab/src/cli.ts check|table|spread` runs from a clone and determine each repo's prose corpus globs. Verify: baseline `vocab spread` works in the clones before any edits.

## 2. Wave 1 — Twenty CRM, Yazi, ripgrep

- [x] 2.1 Twenty CRM — layer: demo. Pick a concept cluster (icon-dictionary canonical concepts and synonyms), write `vocabulary.json` with scoped corpus, seed the vocabulary table in `AGENTS.md` and `vocab table --write`, add the guard, measure before/after `vocab spread`, sweep deepest-first, push `vocab-demo` to the fork. Verify: `vocab check --config vocabulary.json` and `vocab table --check AGENTS.md` exit 0 after the sweep; after-spread recorded; compare URL captured.
- [x] 2.2 Yazi — layer: demo. Pick a cluster from the established terms (e.g. folder/directory, hover/cursor with kept senses), write `vocabulary.json`, add the table to `AGENTS.md`, guard, sweep, push `vocab-demo` to the fork. Verify: both `vocab` commands exit 0 after the sweep; before/after spread and compare URL recorded.
- [x] 2.3 ripgrep — layer: demo. Pick a small cluster (pattern/regex/matcher/searcher as prose allows), write `vocabulary.json`, add the table to the contract file, guard, sweep, push `vocab-demo` to the fork. Verify: both `vocab` commands exit 0 after the sweep; before/after spread and compare URL recorded.
- [x] 2.4 Wave 1 write-up — layer: docs. Create `docs/research/2026-12-17-public-repo-demo.md` with the repo list and one paragraph per Wave 1 repo (cluster, before/after spread, guard, compare URL, SHAs, surprises/docs gaps). Verify: each Wave 1 repo has all fields and the first-wave loop is reviewed before Wave 2.

## 3. Wave 2 — remaining six repos

- [x] 3.1 FastAPI — layer: demo. Gate `docs/en/docs` on the existing path-operation convention; config, table, guard, before/after spread, sweep, push `vocab-demo` to the fork. Verify: `vocab check` and `vocab table --check` exit 0; results recorded.
- [x] 3.2 Excalidraw — layer: demo. Pick a concept cluster (element/shape/scene/binding), config, table, guard, spread, sweep, push `vocab-demo`. Verify: both `vocab` commands exit 0; results recorded.
- [x] 3.3 Traefik — layer: demo. Gate `docs/content` + `AGENTS.md` on the Core vocabulary (EntryPoint, Router, Middleware, Service, Provider; install/routing configuration), config, table, guard, spread, sweep, push `vocab-demo`. Verify: both `vocab` commands exit 0; results recorded.
- [x] 3.4 servers-fleet — layer: demo. Encode its existing vocabulary standard, replace the hand-written `tests/test_vocabulary.py` guard with `vocab check` + `vocab table --check`, sweep, push `vocab-demo`. Verify: both `vocab` commands exit 0; before/after spread and compare URL recorded.
- [x] 3.5 grimoire — layer: demo. Pick a cluster (bookmark/tag/collection vocabulary), config, table, guard, spread, sweep, push `vocab-demo`. Verify: both `vocab` commands exit 0; results recorded.
- [x] 3.6 remindit-app-pwa — layer: demo. Pick a cluster (item/product/list domain terms), config, table, guard, spread, sweep, push `vocab-demo`. Verify: both `vocab` commands exit 0; results recorded.
- [x] 3.7 Complete the research record — layer: docs. Add the Wave 2 paragraphs, the candidates-only list (Click, Payload, Immich, Zellij, Syncthing, Cobra, al-yo-bo, my-opencode-config) and the docs gaps to `docs/research/2026-12-17-public-repo-demo.md`. Verify: all nine repos have a paragraph and every unused candidate is marked as not run.

## 4. Examples, docs and verification

- [x] 4.1 Examples from the best configs — layer: examples. Add `examples/<repo>/` (README, `vocabulary.json`, sample corpus under `openspec/`, generated `AGENTS.md`) for the strongest clusters; avoid duplicating `examples/siterr`/`examples/servers` unless a run updates them. Verify: `vocab check --config examples/<repo>/vocabulary.json` and `vocab table --check examples/<repo>/AGENTS.md --config examples/<repo>/vocabulary.json` exit 0.
- [x] 4.2 Docs fixes — layer: docs. Apply only README/docs changes the runs proved. Verify: docs match the CLI; no invented features.
- [x] 4.3 Full verification — layer: test. Run `bun test`, `bun run typecheck`, `openspec validate --all --strict`, `bun run status --check`. Verify: all exit 0.

## Workflow follow-up

- Archive after checks; update the `ROADMAP.md` seal if the archive date is newer and regenerate `STATUS.md`; commit the archive + roadmap + status together.
