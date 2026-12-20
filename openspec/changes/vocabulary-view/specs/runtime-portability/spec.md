# Spec Delta

## MODIFIED Requirements

### Requirement: Published CLI runs on Node

The published bin SHALL start with `#!/usr/bin/env node` and import compiled JavaScript from `dist/`.
No shipped file SHALL call a Bun API. `engines.node` SHALL declare the supported floor and
`engines.bun` SHALL NOT be present.

#### Scenario: User without Bun

- **WHEN** an npm-installed `vocab help`, `check`, `table`, `spread` and `view` run under Node ≥ 20.18 with Bun absent
- **THEN** each command behaves as it does in the repository and no Bun binary is required

#### Scenario: Native TypeScript is rejected

- **WHEN** a release would ship `src/*.ts` and rely on the runtime to strip types
- **THEN** the change is rejected, because Node and Deno refuse type stripping under `node_modules`

### Requirement: Deterministic commands stay offline

`check`, `table`, `spread` and `view` SHALL keep the same offline, deterministic behaviour after
compilation, including Unicode-aware whole-term matching, derived plurals, sorted output and stale
allow failure.

#### Scenario: Compiled check matches source behaviour

- **WHEN** the compiled CLI runs `check` against a corpus with one retired word and one stale allow entry
- **THEN** it reports both findings and exits 1, as the TypeScript entry does

#### Scenario: Compiled view matches source behaviour

- **WHEN** the compiled CLI runs `view --json` against a corpus with canonical and retired mentions under Node with Bun absent
- **THEN** it prints the same model as the TypeScript entry, offline, and exits 0
