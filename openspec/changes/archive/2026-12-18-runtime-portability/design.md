# Design

- The portable glob helper implements only the patterns this project uses (`**` across segments,
  `*` and `?` inside a segment, character classes, dot-entry exclusion at scan time). Scenario tests
  pin the `Bun.Glob` semantics for root files, `**/*.md`, trailing `archive/**` and file-only results.
- `dist/` is committed, not generated at publish: releases are immutable and the gate can compare a
  fresh build to the committed one without mutating the repository. `bun run build` regenerates it.
- Node ≥20.18 comes from the JSON import attribute in `src/datamuse.ts`; native TS would need 22.18
  and still fails under `node_modules`, so it is rejected. No runtime dependency is added;
  `@types/node` is already present transitively for the build.
- The release gate checks the node shebang, `engines.node`, the compiled allowlist, build freshness
  and an explicit `node <installed bin> help` run. That closes the failure that shipped 0.1.x only
  worked with Bun.
- Docs distinguish immutable Bun-only 0.1.x from portable 0.2.0+; CI examples use `setup-node` and
  `npm install -g` rather than Bun.
