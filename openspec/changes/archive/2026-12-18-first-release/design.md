# Design

## Identity

- Package name: `agents-vocabulary`, checked free on npm 2026-12-18. Plain `vocab` is owned by an
  unrelated project; the scoped `@leonistor/vocab` and substitute `vocab-cli` alternatives were
  declined in favour of a real project rename.
- CLI command: `vocab` stays. It is the documented surface in `README.md`, `docs/method.md`, the
  examples and the downstream guards; renaming it would churn the method without helping the registry.
- Datamuse User-Agent follows the package name (`agents-vocabulary/<version>`), with the version still
  read from `package.json` as the single source.
- The GitHub repo name is left to Leo: renaming it changes remote URLs for existing clones. The
  command is handed over, not run.

## Release shape

- Version stays `0.1.0` (already in `package.json`); a first release needs no bump.
- Keep a Changelog: retitle `[Unreleased]` to `[0.1.0] - 2026-12-18`, add a fresh empty
  `[Unreleased]`; `bun run changelog --check` validates the shape.
- `STATUS.md` is generated: change the title in `scripts/status.ts` and regenerate with
  `bun run status`. Never hand-edit the generated file.
- All edits are on `main` in semantic commits (solo repo); tag `v0.1.0` is local until pushed.
  No npm auth on this machine, so `npm login` and `npm publish` are Leo's steps.

## Verification

`bun test`, `bun run typecheck`, `bun run changelog --check`, `bun run status --check`,
`openspec validate --all --strict`, `bun pm pack --dry-run`. All must exit 0 before the tag.
