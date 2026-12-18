# Design

## Decisions

- **Validate what npm will ship.** `npm publish` is the intended publisher, so the gate uses
  `npm pack --dry-run --json` as the source of truth. `bun pm pack --dry-run` and `bun publish
  --dry-run` add no signal for that path and are not run.
- **Exact tarball allowlist, not presence checks.** A secret, scratch file or leaked `eval/results/`
  is permanent once published. The gate compares the full packed path set to `EXPECTED_FILES` and
  reports unexpected and missing files; adding a shipped file is a deliberate edit to that list.
- **Prove the tarball runs.** `npm pack` into a temp directory, `npm install` it into a clean prefix
  and run the installed `vocab help`. This catches the bin link, the relative `../src/cli.ts`
  import and missing sources — the failures that actually brick a release. npm's developer guide
  recommends this smoke test.
- **No network or auth in the gate.** `npm whoami` and `npm view` are printed, not executed: the
  former breaks unauthenticated contributors and CI, the latter is time-of-check/time-of-use and
  `npm publish` itself refuses an existing version. `--dry-run` is not honoured by `dist-tag` or
  `owner`, so recovery commands must never be rehearsed that way.
- **No manifest mutation.** `npm pkg fix` rewrites `package.json`; the gate asserts `bin.vocab` is
  exactly `bin/vocab.js` (the leading-`./` normalization that caused the earlier publish warning)
  and reads the shebang instead. `npm publish --dry-run` is left to Leo's manual checklist.
- **Keep the Bun shebang here.** npm documents a `node` shebang for bins, and `engines.bun` is
  advisory only — it produces no npm install warning. Switching to Node would require a build step,
  a `dist/` and changes to `bin`/`files`. Bun-only is a product decision for Leo before publish;
  the docs state the risk and the gate verifies the Bun smoke path.
- **Narrow spec.** One `release-guard` capability with three requirements and a few behaviour-level
  scenarios — not one scenario per internal assertion.

## Verification

`bun test`, `bun run typecheck`, `bun run changelog --check`, `bun run status --check`,
`openspec validate --all --strict`, and an end-to-end `bun run release:check` on a clean tree.
Archive the same day (`roadmap_through: 2026-12-18-changelog` shares the date prefix), regenerate
`STATUS.md` and commit on `main`. No push and no publish.
