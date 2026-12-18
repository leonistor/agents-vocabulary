# Design

- **Version:** `0.1.1`, not `0.2.0`. The delta is docs and tooling; a minor bump would claim a feature.
- **Changelog:** Keep a Changelog shape, `[Unreleased]` first, `0.1.1` below it with a real date and a
  fresh empty `[Unreleased]`; `bun run changelog --check` validates ordering and descending versions.
- **Tarball:** `docs/agents.md` is already in the release allowlist; no `files` or allowlist change.
  `bun run release:check` must pass on a clean tree with `v0.1.1` at HEAD before publishing.
- **Order:** verify → commit → tag → run gate → human publishes → record integrity → move the still
  unpushed tag if needed → push. Moving an unpushed local tag is safe; a pushed tag is never moved.
- **Hints:** the release docs and gate output no longer assume a first publish — `npm publish` itself
  refuses an existing name/version, and `npm view ... versions` lists what is live.
- No spec delta, no dependencies, no CLI behaviour change.
