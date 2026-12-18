# Design

- Two research lanes ran in parallel: one mapped every Bun-specific call in the source with local
  experiments; one read official Node/Bun/Deno/npm docs. Their recommendations disagreed, so a third
  experiment patched the shebang in an installed copy and proved Node refuses TS under `node_modules`.
  The findings note records both the evidence and the resolved conflict.
- The note separates "docs say" from "observed here" and gives exact commands and URLs. It recommends
  a `tsc` emit with `rewriteRelativeImportExtensions` over a Bun bundle: zero runtime deps, an
  inspectable artifact, and no permanent wrapper-entry convention.
- Native TS is rejected despite working in a checkout — the npm-installed case is the one users hit.
- No code changes: the build layout, Node floor and `@types/node` declaration are decisions for Leo
  after he reads the note.
