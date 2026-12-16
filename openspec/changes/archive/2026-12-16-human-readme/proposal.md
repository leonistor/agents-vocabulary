# Proposal

## Why

The README described commands but not the method or why a visitor should care, and the examples
only carried a synthetic demo. Leo asked for a human-first GitHub front door, the two real
glossaries as examples, and a pointer to the cookbook in his public opencode profile.

## What Changes

- Rewrite `README.md` around what vocab is, why it helps, the method in one screen, the two real
  glossaries and the cookbook link, keeping the config schema and command reference accurate.
- Add `examples/siterr/` and `examples/servers/`: project summary, `vocabulary.json` adapted from
  the real glossaries, sample corpus under `openspec/`, archived record excluded by config, and
  the generated `AGENTS.md` table.
- No CLI or spec behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. This is a documentation and examples change (`skip_specs: true`).

## Impact

`README.md`, `examples/siterr/**`, `examples/servers/**`. No runtime code or dependency changes.
