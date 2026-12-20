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
- The original project's guard carried 36 allow entries across 53 matching lines; this excerpt
  keeps a representative set so the fixture stays readable.

## Vocabulary table from `AGENTS.md`

| canonical | means | retires | notes |
| --- | --- | --- | --- |
| **target** | one machine in the fleet; its risk class decides what an agent may do | *server*, *machine*, *box* | server, machine and box survive as English, not as the fleet's noun |
| **stack** | a self-hosted compose app on a stacks host | *tool* | tool survives for an agent's tool call and tooling |
| **app** | a project's deployed surface on a target | — | not one-to-one with a deployment entry |
| **instrument** | a workstation utility beside the fleet | — | declared for visibility only |
| **subject** | the umbrella over target, stack, app and instrument | — | used by the console inventory |

Kept on purpose: English senses ("a path on a machine", "machine-readable", "off-box"), software
roles ("git server", "SSH-only server"), the hostname `server.vitrina.promo`, the path `/srv/tools`,
and frozen scenario names. Each is an allow entry with a reason, not an exemption.

## `vocabulary.json`

```json
{
  "corpus": ["openspec/**/*.md"],
  "exclude": ["openspec/changes/archive/**"],
  "terms": [
    {
      "canonical": "target",
      "means": "one machine in the fleet; its risk class decides what an agent may do",
      "retires": ["server", "machine", "box"],
      "notes": "server, machine and box survive as English, not as the fleet's noun"
    },
    {
      "canonical": "stack",
      "means": "a self-hosted compose app on a stacks host",
      "retires": ["tool"],
      "notes": "tool survives for an agent's tool call and tooling"
    },
    {
      "canonical": "app",
      "means": "a project's deployed surface on a target",
      "notes": "not one-to-one with a deployment entry"
    },
    {
      "canonical": "instrument",
      "means": "a workstation utility beside the fleet",
      "notes": "declared for visibility only"
    },
    {
      "canonical": "subject",
      "means": "the umbrella over target, stack, app and instrument",
      "notes": "used by the console inventory"
    }
  ],
  "allow": [
    { "phrase": "machine-readable", "reason": "English: a data format, not a machine (D-2)" },
    { "phrase": "off-box", "reason": "English idiom: not on that machine (D-2)" },
    { "phrase": "the operator's machine", "reason": "English: the operator's Mac is not a fleet target (D-2)" },
    { "phrase": "a path on a machine", "reason": "English: a filesystem path, not a fleet noun (D-2)" },
    { "phrase": "git server", "reason": "software role" },
    { "phrase": "SSH-only server", "reason": "software role" },
    { "phrase": "server.vitrina.promo", "reason": "hostname literal" },
    { "phrase": "/srv/tools", "reason": "the target's directory keeps its former name (D-2)" },
    { "phrase": "Scenario: A box stops talking", "reason": "frozen scenario name (D-3)" },
    { "phrase": "Scenario: The server is observed", "reason": "frozen scenario name (D-3)" },
    {
      "phrase": "`tool(s)`, `server(s)`, `machine(s)`, `box(es)`",
      "reason": "the guard listing what it forbids"
    }
  ]
}
```

## Run it

From the repository root:

```sh
bun run src/cli.ts check      --config examples/servers/vocabulary.json
bun run src/cli.ts table      --config examples/servers/vocabulary.json
bun run src/cli.ts table --check examples/servers/AGENTS.md --config examples/servers/vocabulary.json
bun run src/cli.ts spread tool --config examples/servers/vocabulary.json
bun run src/cli.ts view --layout bars --config examples/servers/vocabulary.json --out servers-view.html
```

`servers-view.html` is a self-contained page; open it in a browser.
