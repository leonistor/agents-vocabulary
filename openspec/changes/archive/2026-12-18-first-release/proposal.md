# Proposal

## Why

Leo asked for the first release. The npm name `vocab` belongs to an unrelated package
(`openappjs/vocab`), so the project is renamed instead of publishing under a scoped or substitute
name. `agents-vocabulary` was checked free on npm on 2026-12-18. The CLI command stays `vocab`.

## What Changes

- Rename the package to `agents-vocabulary` in `package.json`; align the Datamuse User-Agent and its test with the new name, still deriving the version from `package.json`.
- Rename human-facing project headings — README title, intro and install section, generated status title, eval report title. Keep every `vocab <command>` reference: the CLI command and the method's vocabulary do not change.
- Record the rename as a user-facing change, promote `[Unreleased]` to `[0.1.0] - 2026-12-18` and add a fresh empty `[Unreleased]`.
- Update the README install instructions for the published package, keeping a from-repository path.
- No behaviour change to `check`, `table`, `spread`, `synonyms` or `neighbours`; no spec delta
  (`skip_specs: true`). The deterministic commands stay offline and dependency-free.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is a release and identity change; no product specification changes.

## Impact

`package.json`, `src/datamuse.ts`, `test/datamuse.test.ts`, `README.md`, `scripts/status.ts`
(regenerated `STATUS.md`), `eval/run.ts`, `CHANGELOG.md`. The tag is local; publishing, pushing and
the optional GitHub repo rename are handed to Leo — none are performed here.
