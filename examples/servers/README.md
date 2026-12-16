# Example: servers

**servers** is a self-hosted fleet control plane for a small set of targets: the declared state,
the policy, and the OpenSpec changes that act on them. It runs a read-only console and keeps its
contract in `openspec/specs/**`.

The vocabulary change (`fleet-vocabulary`, 2026-11-23) fixed five terms: a **target** is one
machine in the fleet, a **stack** is a self-hosted compose app, an **app** is a deployed surface
on a target, an **instrument** is a workstation utility, and **subject** is the umbrella. "Tool"
was retired for the compose-app sense because it also named an agent's tool call — in a repository
read by agents, that ambiguity mattered most. "Server", "machine" and "box" survive as English and
are kept through allow entries with reasons; hostnames, paths, frozen scenario names and software
roles are the same.

- This example: `vocabulary.json` (the five canonical terms plus representative allow entries),
  a small sample contract under `openspec/`, and the generated table in `AGENTS.md`.
- The original project's guard carried 35 allow entries across 53 lines; this excerpt keeps a
  representative set so the fixture stays readable.

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/servers/vocabulary.json
bun run src/cli.ts table      --config examples/servers/vocabulary.json
bun run src/cli.ts table --check examples/servers/AGENTS.md --config examples/servers/vocabulary.json
bun run src/cli.ts spread tool --config examples/servers/vocabulary.json
```
