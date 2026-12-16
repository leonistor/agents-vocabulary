# roadmap-status-sync Specification

## Purpose

Keeps a repository's generated status view derived from OpenSpec and its roadmap intent hand-written, so a roadmap left behind the newest archive fails instead of drifting silently.

## Requirements

### Requirement: Roadmap seal

`ROADMAP.md` SHALL open with a `roadmap_through:` line naming the newest archive folder it
has been reviewed through. The status generator SHALL compare that folder's `YYYY-MM-DD`
date prefix with the date prefix of the newest archive; when the seal is missing or its
date is earlier than the newest archive's date, the command SHALL exit 1 and the status
state SHALL be `roadmap-stale`. Two archives with the same date prefix SHALL NOT make the
seal stale.

#### Scenario: Current seal passes

- **WHEN** `roadmap_through` names the newest archive or an archive with the same date prefix
- **THEN** the generator exits 0 and the state is not `roadmap-stale`

#### Scenario: A stale seal fails

- **WHEN** `roadmap_through` names an archive older than the newest archive, or is missing
- **THEN** the generator exits 1, the state is `roadmap-stale`, and the output names both the seal and the newest archive

### Requirement: Generated status content

`bun run status` SHALL write `STATUS.md` from OpenSpec's own JSON output and authored
prose: the capability list with purpose summaries and requirement counts, changes in flight
with task counts, shipped archives newest first with date, tasks and the proposal's Why
sentence, and the strict-validation totals.

#### Scenario: Status reports shipped work

- **WHEN** an archive exists and the seal is current
- **THEN** `STATUS.md` contains the archive's row and the validation totals

### Requirement: Status state and idempotence

The status state word SHALL be one of `in-flight`, `roadmap-stale`, `ready-to-open`,
`awaiting-owner-decision` or `nothing-active`. An unchanged run SHALL write nothing; the
`Generated ...` timestamp line SHALL be excluded from the change comparison. `bun run
status --check` SHALL be read-only.

#### Scenario: An unchanged run writes nothing

- **WHEN** the generator runs twice with different timestamps and unchanged OpenSpec inputs
- **THEN** the file is written once and `--check` does not write it

### Requirement: Failure handling and pre-commit guard

When an OpenSpec input cannot be gathered or parsed, the generator SHALL exit 2 and SHALL
NOT write or publish a partial `STATUS.md`. The repository's pre-commit hook SHALL run
`bun run status --check` and refuse the commit on a non-zero exit; `AGENTS.md` and
`openspec/config.yaml` archive guidance SHALL name the same command and the date-prefix
seal.

#### Scenario: Unreadable inputs publish nothing

- **WHEN** an OpenSpec command fails
- **THEN** the generator exits 2, prints the failure, and leaves `STATUS.md` absent or unchanged

#### Scenario: A stale roadmap blocks the commit

- **WHEN** the pre-commit hook runs while `roadmap_through` is behind the newest archive
- **THEN** `bun run status --check` exits 1 and the commit is refused
