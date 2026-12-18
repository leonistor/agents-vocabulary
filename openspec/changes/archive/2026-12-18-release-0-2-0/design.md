# Design

- **Version:** `0.2.0` — the portability work removes a Bun requirement, which is a feature; a patch
  would misstate the change. The earlier `0.1.1` patch remains historically correct for docs only.
- **Build:** `dist/package.json` is copied from the root manifest at build time, so the root bump
  requires `bun run build`; `release:check` compares a fresh build with the committed artifact and
  would fail on a stale manifest.
- **Changelog:** `[Unreleased]` stays first, `0.2.0` carries the real date and both Changed entries,
  and a fresh empty `[Unreleased]` opens the file. The changelog guard validates ordering.
- **Order:** verify → commit → tag → gate → human publishes → release log → push. The tag stays
  local until the push, so it can be corrected if needed. No pushes or publishes in this change.
