# Proposal

## Why

The roadmap asks for separate agent skills — maintenance, setup, evaluate-repo and suggestions. The
existing global `vocab` skill is a 35-line catch-all with hard-coded local paths and missing project
rules. Before writing any skill, the boundaries, install paths and distribution choice need evidence.

## What Changes

- Add `docs/research/2026-12-18-separate-skills.md`: the current skill's coverage, official Agent
  Skills spec and per-agent install roots, a boundary table for each proposed skill, the eval evidence
  that shapes suggestions wording, a distribution recommendation and an ordered build proposal.
- No skill files, no CLI change and no spec delta: this produces findings for Leo's pick
  (`skip_specs: true`). Skills remain source-only; nothing ships in the npm package yet.

## Capabilities

No capability gets a delta. Layers touched: docs/research only. Out of scope: creating `skills/`,
editing the global skill, adding an MCP server, and the separate skills-directory submissions item.

## Impact

`docs/research/2026-12-18-separate-skills.md` (new), this change and regenerated `STATUS.md`. The
recommendation — maintenance first, suggestions after the eval follow-up, setup/evaluate-repo as thin
docs — is a decision for Leo, not work done here.
