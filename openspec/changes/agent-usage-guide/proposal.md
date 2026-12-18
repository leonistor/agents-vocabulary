# Proposal

## Why

The roadmap asks for a vendor-neutral adoption guide: how a user puts the generated vocabulary table
where an agent reads it, where the guard runs, and which agent surfaces are worth shipping. README and
`docs/method.md` cover the schema and the method, but not per-agent discovery or installation.

## What Changes

- Add `docs/agents.md`: the standard/contract/enforcement split, a four-step setup, a copy-paste
  `AGENTS.md` snippet, a local script and GitHub Actions guard, per-agent note for Claude Code,
  Codex and OpenCode, the optional-skill boundary, the recorded no-MCP decision and troubleshooting.
- Link the guide from README § "Keeping the table honest"; add the shipped doc to the release
  tarball allowlist so `bun run release:check` keeps it in the package.
- Record the guide under `## [Unreleased]`; no CLI behaviour change and no runtime dependency
  (`skip_specs: true`).

## Capabilities

No spec delta. This is documentation about installing and enforcing existing behaviour; the
`release-guard` capability already covers what ships in the tarball.

## Impact

`docs/agents.md` (new), `README.md`, `scripts/release.ts`, `CHANGELOG.md`, this change and the
regenerated `STATUS.md`. No changes to the CLI, config schema, examples or the skills directory.
