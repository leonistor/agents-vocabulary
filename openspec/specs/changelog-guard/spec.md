# changelog-guard Specification

## Purpose

Keeps `vocab`'s user-facing changelog well-formed in Keep a Changelog shape and its release headings in descending Semantic Versioning order through a deterministic, offline check wired into the commit and CI guards.

## Requirements

### Requirement: Changelog title and unreleased section

`CHANGELOG.md` at the repository root SHALL contain one `# Changelog` title, its first level-two heading SHALL be `## [Unreleased]`, and `[Unreleased]` SHALL appear exactly once.

#### Scenario: Valid opening

- **WHEN** `CHANGELOG.md` has one `# Changelog` title followed by `## [Unreleased]` as its first level-two heading
- **THEN** the check accepts the opening

#### Scenario: Missing unreleased section

- **WHEN** `CHANGELOG.md` has no `## [Unreleased]` heading
- **THEN** the check fails naming the missing unreleased section

#### Scenario: Duplicate unreleased section

- **WHEN** more than one level-two heading reads `[Unreleased]`
- **THEN** the check fails naming the duplicate unreleased section

### Requirement: Release version headings

Each released section heading SHALL match `## [MAJOR.MINOR.PATCH] - YYYY-MM-DD` with a valid calendar date, and released versions SHALL follow `[Unreleased]` in strictly descending SemVer order with no duplicates.

#### Scenario: Valid release order

- **WHEN** `[Unreleased]` is followed by `## [0.2.0] - 2026-12-17` and `## [0.1.0] - 2026-12-16`
- **THEN** the check accepts both release headings

#### Scenario: Out-of-order release versions

- **WHEN** a released version appears after an older released version
- **THEN** the check fails naming the ordering problem and line

#### Scenario: Duplicate release version

- **WHEN** the same released version appears in two section headings
- **THEN** the check fails naming the duplicate version

#### Scenario: Malformed heading or date

- **WHEN** a version heading is not `MAJOR.MINOR.PATCH` or its date is not a real `YYYY-MM-DD` day
- **THEN** the check fails naming the heading line and the problem

### Requirement: Category sections and entries

Under each level-two section, level-three headings SHALL be limited to `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed` and `Security`, each at most once, and each category SHALL contain at least one `- ` bullet entry; each released version SHALL contain at least one category.

#### Scenario: Valid categories

- **WHEN** a section has one or more allowed category headings, each with bullet entries, and no category repeats
- **THEN** the check accepts the section

#### Scenario: Empty unreleased section

- **WHEN** `## [Unreleased]` has no category headings and the released sections are valid
- **THEN** the check accepts the empty unreleased section

#### Scenario: Unknown or duplicate category

- **WHEN** a section has a level-three heading outside the six names or repeats one of them
- **THEN** the check fails naming the heading and line

#### Scenario: Empty category

- **WHEN** a category heading has no `- ` bullet entry before the next heading
- **THEN** the check fails naming the empty category and line

#### Scenario: Released version without categories

- **WHEN** a released version heading is followed directly by another level-two heading or only blank lines
- **THEN** the check fails naming the empty released version and line

### Requirement: Deterministic validator command

`bun run changelog --check` SHALL validate `CHANGELOG.md` deterministically and offline without modifying files, exiting 0 when valid, 1 when findings exist, and 2 when `CHANGELOG.md` cannot be read.

#### Scenario: Valid changelog passes

- **WHEN** `CHANGELOG.md` satisfies the structure rules
- **THEN** the command exits 0 and leaves the file unchanged

#### Scenario: Findings fail with locations

- **WHEN** `CHANGELOG.md` has one or more structural problems
- **THEN** the command exits 1 and prints each finding with its location and problem

#### Scenario: Unreadable input exits 2

- **WHEN** `CHANGELOG.md` is missing or cannot be read
- **THEN** the command exits 2 and prints an error naming the file, writing nothing

### Requirement: Commit and CI guards

The pre-commit hook and CI workflow SHALL run `bun run changelog --check` alongside the existing status guard and refuse the commit or fail the job on non-zero exit; `AGENTS.md` and `openspec/config.yaml` SHALL state the same command, the `[Unreleased]` update rule and the release step.

#### Scenario: Malformed changelog blocks the commit

- **WHEN** the pre-commit hook runs while `CHANGELOG.md` fails the check
- **THEN** `bun run changelog --check` exits non-zero and the hook refuses the commit

#### Scenario: CI fails on a malformed changelog

- **WHEN** the CI workflow runs for a commit whose `CHANGELOG.md` fails the check
- **THEN** the workflow executes `bun run changelog --check` and the job fails

#### Scenario: Keeping docs name the rule

- **WHEN** a reader opens `AGENTS.md` and the archive guidance in `openspec/config.yaml`
- **THEN** both name `bun run changelog --check`, the `[Unreleased]` update rule for user-facing changes, and the release step
