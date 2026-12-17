# Design

## Context

See `proposal.md` — Why. The demo workspace is `/Users/leo/work/vocab-demo/`, a sibling of
`~/work/vocab` outside its git tree. External repos clone from upstream and get a `fork` remote at
`github.com/leonistor/<repo>`; Leo's public repos clone from `leonistor/<repo>`. Every clone gets a
`vocab-demo` branch.

- **Wave 1:** Twenty CRM (`twentyhq/twenty`, TS, ~4.1 GB), Yazi (`sxyazi/yazi`, Rust, ~10 MB),
  ripgrep (`BurntSushi/ripgrep`, Rust, ~6 MB).
- **Wave 2:** FastAPI (`fastapi/fastapi`, Python, ~60 MB), Excalidraw (`excalidraw/excalidraw`,
  TS, ~110 MB), Traefik (`traefik/traefik`, Go, ~163 MB), servers-fleet (`leonistor/servers-fleet`,
  Python, ~1.5 MB), grimoire (`leonistor/grimoire`, TS fork, ~31 MB), remindit-app-pwa
  (`leonistor/remindit-app-pwa`, TS, ~11.5 MB).
- Term clusters are chosen during each run; the exploration's cluster candidates are notes, not
  locked.

## Goals / Non-Goals

**Goals:**

- Every repo has a working standard (config + generated table + guard), a clean sweep on its
  branch, before/after `vocab spread` recorded, and a pushed `vocab-demo` branch with a compare
  URL.
- One research record with one paragraph per repo, the candidates list and the docs gaps.
- The best configs committed under `examples/<repo>/` in the established example shape.

**Non-Goals:**

- Changing the `vocab` CLI or specs; publishing `vocab`; upstream PRs/issues/comments; a reusable
  demo runner; locking clusters before the runs.

## Decisions

- **Prose-first corpus.** `vocab check` / `spread` match whole terms only; `camelCase` /
  `snake_case` identifiers do not match. Each repo's `corpus` targets prose (docs, specs,
  `AGENTS.md` / `CONTRIBUTING.md`, comments where tractable) where the wording is what the method
  governs. Identifier drift found on the way is recorded as a finding for the roadmap's
  identifier-aware scanning item, not gated.
- **Contract file.** The generated table goes into the repo's existing agent contract where one
  exists (`AGENTS.md` for Twenty, Yazi, Excalidraw, Traefik, servers-fleet, grimoire,
  remindit-app-pwa; FastAPI uses its docs), maintained with `vocab table --write` / `--check`.
  Seeding the first table block is a manual edit because `vocab init` does not exist yet — recorded
  as a finding.
- **Guard.** On each branch, add a guard step (test script or CI job) that runs `vocab check` and
  `vocab table --check`. Since `vocab` is pre-release, the guard invokes the local CLI
  (`bun /Users/leo/work/vocab/src/cli.ts` or the linked `vocab`); the write-up states this
  limitation.
- **Clone strategy.** Normal clones for the small/medium repos; Twenty CRM uses a blobless/sparse
  clone scoped to the packages chosen for its corpus (`packages/twenty-server` / `twenty-shared` /
  docs). If the sparse scope cannot work, record why and fall back to a smaller official package
  scope.
- **Fork protocol.** `origin` is upstream (external) or `leonistor/<repo>` (personal); `fork` is
  `github.com/leonistor/<repo>` for the six external repos. Push `vocab-demo` to the fork/personal
  repo and record the compare URL; never push to upstream, never open issues/PRs/comments (Yazi's
  `AGENTS.md` forbids them too).
- **Safety of the sweep.** Sweep deepest-first on each `vocab-demo` branch, leave archive/research
  records untouched, run the repo's lightest relevant check and `vocab check` +
  `vocab table --check`; keep the clone on disk until the write-up is archived.
- **Examples selection.** At write-up time, pick the strongest clusters from the runs for
  `examples/<repo>/` (`README.md`, `vocabulary.json`, sample corpus under `openspec/`, generated
  `AGENTS.md`), avoiding a duplicate of the existing `examples/siterr` and `examples/servers`
  unless a run updates them.
- **Record.** `docs/research/2026-12-17-public-repo-demo.md` holds the repo list and one paragraph
  per repo: cluster, before/after `vocab spread`, guard, compare URL, base/head SHAs, surprises and
  docs gaps; unused candidates are listed as candidates only.

## Risks / Trade-offs

- [Twenty's ~4.1 GB clone is slow/large] → blobless/sparse clone scoped to the corpus packages;
  record the actual clone command and tree size.
- [Generic retire words inflate allow lists] → keep each cluster narrow (2–5 retired words) and
  the corpus scoped; record allow-list lessons.
- [Pushed demo branches are public] → only `vocab-demo` branches in `leonistor/*`; no upstream PRs
  or upstream pushes; clones stay local.
- [Unpublished CLI makes the guard unrunnable in the repo's own CI] → the guard calls the local CLI
  and the write-up says so; the guard shows the shape, not a working CI run.
- [Nine repos is a long sweep] → Wave 1 (three repos) is written up before Wave 2 starts; stop and
  report if a repo's cluster is not defensible rather than inventing one.

## Open Questions

None blocking; each repo's cluster is picked at the start of its task and recorded in the research
note.
