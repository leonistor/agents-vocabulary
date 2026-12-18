# release-guard Specification

## Purpose

Keep the first and later npm releases of `agents-vocabulary` safe to prepare by checking repository
state, the exact publishable tarball and an installed smoke test before a human publishes.

## Requirements

### Requirement: Unsafe repository state blocks the gate

`bun run release:check` SHALL fail when tracked or untracked files are present in the working tree,
when `package.json`'s version has no matching `v<version>` tag or no released changelog section, and
when the project's own test, typecheck, changelog or status checks fail. It SHALL NOT publish or
modify `package.json`.

#### Scenario: Clean release state

- **WHEN** the tree is clean, `v0.1.0` exists and `CHANGELOG.md` has `## [0.1.0] - 2026-12-18`
- **THEN** the gate reports these checks as passed and continues

#### Scenario: Dirty tree or wrong version

- **WHEN** any file is uncommitted or the version has no tag or released changelog section
- **THEN** the gate fails naming the problem and exits nonzero without publishing

### Requirement: Tarball contents must match an allowlist

The gate SHALL read the npm dry-run pack file list and fail when any path is absent from or added to
the expected set of published files.

#### Scenario: Unexpected file in the tarball

- **WHEN** the packed file list contains a path outside the expected set, such as `.env`
- **THEN** the gate fails naming the unexpected file

#### Scenario: Missing launcher or source

- **WHEN** `bin/vocab.js` or a compiled `dist/src/*.js` file it imports is absent from the packed file list
- **THEN** the gate fails naming the missing file

#### Scenario: Exact allowlist

- **WHEN** the packed file list equals the expected set of compiled files, docs and package metadata
- **THEN** the gate reports the tarball as passed with its file count

### Requirement: The packed tarball must run when installed

The gate SHALL pack into a temporary directory, install that tarball into a clean prefix, run the
installed `vocab help` both directly and with `node`, and fail if installation or either smoke
command fails.

#### Scenario: Installed binary works

- **WHEN** the tarball installs and the installed `vocab help` prints usage under a plain Node shebang and an explicit `node` invocation
- **THEN** the gate passes and prints the human-only publish steps without running them

#### Scenario: Installed binary is broken

- **WHEN** the tarball does not install or either `vocab help` invocation fails
- **THEN** the gate fails naming the failed step and exits nonzero without publishing
